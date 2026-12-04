import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import {
  dispatchPhoneMessage,
  getMessagingProviderStatus,
  normalizeEgyptPhone,
} from "@/lib/phone-messaging";
import {
  findUserByEmailOrPhone,
  listMessages,
  listUsers,
  recordPhoneMessage,
} from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const messages =
    user.role === "admin"
      ? listMessages()
      : listMessages({ userId: user.id, phoneE164: user.phoneE164 });

  return NextResponse.json({
    ok: true,
    messages,
    diagnostics: user.role === "admin" ? getMessagingProviderStatus() : undefined,
  });
}

const sendMessageSchema = z.object({
  mode: z
    .enum(["direct", "broadcast_buyers", "broadcast_artisans", "concierge_inquiry"])
    .default("direct"),
  phone: z.string().trim().max(28).optional(),
  recipientName: z.string().trim().max(120).optional(),
  channel: z.enum(["whatsapp", "sms"]).default("whatsapp"),
  templateKind: z
    .enum([
      "otp_code",
      "welcome",
      "order_confirmed",
      "order_dispatched",
      "deposit_reminder",
      "workshop_verified",
      "concierge_inquiry",
      "custom",
    ])
    .default("custom"),
  orderNumber: z.string().trim().max(32).optional(),
  body: z.string().trim().min(2).max(1000),
});

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = sendMessageSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  // Buyers/artisans can send concierge inquiries linked to their own verified/profile phone
  if (user.role !== "admin") {
    const fallbackPhone = user.phoneE164 || parsed.data.phone;
    const norm = fallbackPhone ? normalizeEgyptPhone(fallbackPhone) : null;
    if (!norm) {
      return NextResponse.json(
        { error: "Valid Egyptian phone required on your account to send messages" },
        { status: 400 },
      );
    }

    const saved = recordPhoneMessage({
      recipientPhoneE164: norm.e164,
      recipientName: user.fullName,
      channel: parsed.data.channel,
      direction: "inbound",
      templateKind: "concierge_inquiry",
      body: parsed.data.body,
      status: "delivered",
      provider: "khatm_sandbox",
      providerMessageId: `inq-${Date.now()}`,
      sentByUserId: user.id,
      orderNumber: parsed.data.orderNumber || null,
    });

    return NextResponse.json({ ok: true, sentCount: 1, messages: [saved] }, { status: 201 });
  }

  // Admin direct / broadcast send
  if (
    parsed.data.mode === "broadcast_buyers" ||
    parsed.data.mode === "broadcast_artisans"
  ) {
    const targetRole =
      parsed.data.mode === "broadcast_buyers" ? "buyer" : "artisan";
    const recipients = listUsers().filter(
      (u) => u.status === "active" && u.role === targetRole && u.phoneE164,
    );

    const results = [];
    for (const target of recipients) {
      if (!target.phoneE164) continue;
      const dispatched = await dispatchPhoneMessage({
        phoneE164: target.phoneE164,
        channel: parsed.data.channel,
        body: parsed.data.body,
      });
      const saved = recordPhoneMessage({
        recipientPhoneE164: target.phoneE164,
        recipientName: target.fullName,
        channel: parsed.data.channel,
        direction: "outbound",
        templateKind: parsed.data.templateKind,
        body: parsed.data.body,
        status: dispatched.status,
        provider: dispatched.provider,
        providerMessageId: dispatched.providerMessageId,
        sentByUserId: user.id,
        orderNumber: parsed.data.orderNumber || null,
      });
      results.push(saved);
    }

    return NextResponse.json(
      { ok: true, sentCount: results.length, messages: results },
      { status: 201 },
    );
  }

  const norm = parsed.data.phone ? normalizeEgyptPhone(parsed.data.phone) : null;
  if (!norm) {
    return NextResponse.json(
      { error: "Enter a valid Egyptian phone (010 / 011 / 012 / 015)" },
      { status: 400 },
    );
  }

  const matchedUser = findUserByEmailOrPhone(norm.e164);
  const dispatched = await dispatchPhoneMessage({
    phoneE164: norm.e164,
    channel: parsed.data.channel,
    body: parsed.data.body,
  });

  const saved = recordPhoneMessage({
    recipientPhoneE164: norm.e164,
    recipientName:
      parsed.data.recipientName?.trim() ||
      matchedUser?.fullName ||
      norm.display,
    channel: parsed.data.channel,
    direction: "outbound",
    templateKind: parsed.data.templateKind,
    body: parsed.data.body,
    status: dispatched.status,
    provider: dispatched.provider,
    providerMessageId: dispatched.providerMessageId,
    sentByUserId: user.id,
    orderNumber: parsed.data.orderNumber || null,
  });

  return NextResponse.json(
    { ok: true, sentCount: 1, messages: [saved] },
    { status: 201 },
  );
}
