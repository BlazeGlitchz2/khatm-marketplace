import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  dispatchPhoneMessage,
  normalizeEgyptPhone,
} from "@/lib/phone-messaging";
import { createOtpChallenge, recordPhoneMessage } from "@/lib/store";

export const runtime = "nodejs";

const otpRequestSchema = z.object({
  phone: z.string().trim().min(9).max(24),
  channel: z.enum(["whatsapp", "sms"]).default("whatsapp"),
  purpose: z.enum(["login", "register", "verify_phone"]).default("login"),
  locale: z.enum(["ar", "en"]).default("ar"),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = otpRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const normalized = normalizeEgyptPhone(parsed.data.phone);
  if (!normalized) {
    return NextResponse.json(
      {
        error:
          parsed.data.locale === "ar"
            ? "يرجى إدخال رقم موبايل مصري صحيح (يبدأ بـ 010 أو 011 أو 012 أو 015)"
            : "Enter a valid Egyptian mobile number (010, 011, 012, or 015)",
      },
      { status: 400 },
    );
  }

  const { challenge, plainCode } = createOtpChallenge({
    phoneE164: normalized.e164,
    purpose: parsed.data.purpose,
  });

  const messageBody =
    parsed.data.locale === "ar"
      ? `رمز التحقق الخاص بك في خَتم هو: ${plainCode}. صالح لمدة 10 دقائق.`
      : `Your KHATM verification code is: ${plainCode}. Valid for 10 minutes.`;

  const dispatched = await dispatchPhoneMessage({
    phoneE164: normalized.e164,
    channel: parsed.data.channel,
    body: messageBody,
  });

  recordPhoneMessage({
    recipientPhoneE164: normalized.e164,
    recipientName: normalized.local,
    channel: parsed.data.channel,
    direction: "outbound",
    templateKind: "otp_code",
    body: messageBody,
    status: dispatched.status,
    provider: dispatched.provider,
    providerMessageId: dispatched.providerMessageId,
    sentByUserId: null,
    orderNumber: null,
  });

  return NextResponse.json({
    ok: true,
    phoneE164: normalized.e164,
    phoneDisplay: normalized.display,
    channel: parsed.data.channel,
    provider: dispatched.provider,
    expiresAt: challenge.expiresAt,
    waDeepLink: dispatched.waDeepLink,
    sandboxCode:
      dispatched.provider === "khatm_sandbox" ? plainCode : undefined,
  });
}
