import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { dispatchPhoneMessage } from "@/lib/phone-messaging";
import { recordPhoneMessage, updateOrderStatus } from "@/lib/store";

export const runtime = "nodejs";

const patchOrderSchema = z.object({
  status: z.enum([
    "PENDING_CONFIRMATION",
    "PENDING_WA_CONFIRMATION",
    "AWAITING_20PCT_DEPOSIT",
    "CONFIRMED_FOR_DISPATCH",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ]),
  notifyPhone: z.boolean().default(true),
  channel: z.enum(["whatsapp", "sms"]).default("whatsapp"),
});

const STATUS_AR: Record<string, string> = {
  PENDING_CONFIRMATION: "قيد المراجعة",
  PENDING_WA_CONFIRMATION: "بانتظار تأكيد واتساب",
  AWAITING_20PCT_DEPOSIT: "بانتظار عربون 20%",
  CONFIRMED_FOR_DISPATCH: "مؤكد وجاهز للتجهيز",
  SHIPPED: "تم الشحن مع المندوب",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغي",
};

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (currentUser.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { orderNumber } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = patchOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const updated = updateOrderStatus(orderNumber, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  let notifiedMessage = null;
  if (parsed.data.notifyPhone && updated.mobileE164) {
    const labelAr = STATUS_AR[updated.status] ?? updated.status;
    const msgBody = `تحديث من خَتم بخصوص طلبك ${updated.orderNumber}: أصبحت حالة الطلب الآن "${labelAr}".`;
    const dispatched = await dispatchPhoneMessage({
      phoneE164: updated.mobileE164,
      channel: parsed.data.channel,
      body: msgBody,
    });
    notifiedMessage = recordPhoneMessage({
      recipientPhoneE164: updated.mobileE164,
      recipientName: updated.customerName,
      channel: parsed.data.channel,
      direction: "outbound",
      templateKind:
        updated.status === "SHIPPED"
          ? "order_dispatched"
          : updated.status === "AWAITING_20PCT_DEPOSIT"
            ? "deposit_reminder"
            : "order_confirmed",
      body: msgBody,
      status: dispatched.status,
      provider: dispatched.provider,
      providerMessageId: dispatched.providerMessageId,
      sentByUserId: currentUser.id,
      orderNumber: updated.orderNumber,
    });
  }

  return NextResponse.json({
    ok: true,
    order: updated,
    message: notifiedMessage,
  });
}
