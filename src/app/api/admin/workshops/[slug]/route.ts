import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { dispatchPhoneMessage } from "@/lib/phone-messaging";
import {
  listUsers,
  recordPhoneMessage,
  updateWorkshopOverride,
} from "@/lib/store";

export const runtime = "nodejs";

const patchWorkshopSchema = z.object({
  isVerifiedSeal: z.boolean(),
  kycStatus: z.enum(["verified", "pending", "paused"]).default("verified"),
  notifyWorkshop: z.boolean().default(false),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (currentUser.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { slug } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = patchWorkshopSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const updated = updateWorkshopOverride(slug, {
    isVerifiedSeal: parsed.data.isVerifiedSeal,
    kycStatus: parsed.data.kycStatus,
  });
  if (!updated) {
    return NextResponse.json({ error: "Workshop not found" }, { status: 404 });
  }

  if (parsed.data.notifyWorkshop) {
    const owner = listUsers().find((u) => u.workshopSlug === slug && u.phoneE164);
    if (owner?.phoneE164) {
      const msgBody = parsed.data.isVerifiedSeal
        ? `مبروك! حصلت ${updated.nameAr} على ختم التوثيق الرسمي في خَتم.`
        : `تحديث إداري من خَتم: حالة مراجعة التوثيق لـ ${updated.nameAr} الآن (${parsed.data.kycStatus}).`;
      const dispatched = await dispatchPhoneMessage({
        phoneE164: owner.phoneE164,
        channel: "whatsapp",
        body: msgBody,
      });
      recordPhoneMessage({
        recipientPhoneE164: owner.phoneE164,
        recipientName: `${owner.fullName} · ${updated.nameAr}`,
        channel: "whatsapp",
        direction: "outbound",
        templateKind: "workshop_verified",
        body: msgBody,
        status: dispatched.status,
        provider: dispatched.provider,
        providerMessageId: dispatched.providerMessageId,
        sentByUserId: currentUser.id,
        orderNumber: null,
      });
    }
  }

  return NextResponse.json({ ok: true, workshop: updated });
}
