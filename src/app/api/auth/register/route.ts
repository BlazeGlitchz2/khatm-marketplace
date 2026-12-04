import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildSessionCookie,
  hashPassword,
  sanitizeUser,
  signSessionToken,
} from "@/lib/auth";
import {
  dispatchPhoneMessage,
  normalizeEgyptPhone,
} from "@/lib/phone-messaging";
import {
  createUser,
  findUserByEmailOrPhone,
  recordPhoneMessage,
} from "@/lib/store";

export const runtime = "nodejs";

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  phone: z.string().trim().min(9).max(24),
  password: z.string().min(6).max(128),
  accountType: z.enum(["buyer", "artisan"]).default("buyer"),
  locale: z.enum(["ar", "en"]).default("ar"),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const normalizedPhone = normalizeEgyptPhone(parsed.data.phone);
  if (!normalizedPhone) {
    return NextResponse.json(
      {
        error:
          parsed.data.locale === "ar"
            ? "يرجى إدخال رقم موبايل مصري صحيح (010 / 011 / 012 / 015)"
            : "Enter a valid Egyptian mobile number (010 / 011 / 012 / 015)",
      },
      { status: 400 },
    );
  }

  const existingByPhone = findUserByEmailOrPhone(normalizedPhone.e164);
  if (existingByPhone) {
    return NextResponse.json(
      {
        error:
          parsed.data.locale === "ar"
            ? "رقم الهاتف مسجل بالفعل. يرجى تسجيل الدخول."
            : "Phone number already registered. Please sign in.",
      },
      { status: 409 },
    );
  }

  const cleanEmail = parsed.data.email?.trim().toLowerCase() || null;
  if (cleanEmail && findUserByEmailOrPhone(cleanEmail)) {
    return NextResponse.json(
      {
        error:
          parsed.data.locale === "ar"
            ? "البريد الإلكتروني مسجل بالفعل."
            : "Email address already registered.",
      },
      { status: 409 },
    );
  }

  const user = createUser({
    fullName: parsed.data.fullName,
    email: cleanEmail,
    phoneE164: normalizedPhone.e164,
    passwordHash: hashPassword(parsed.data.password),
    role: parsed.data.accountType,
    phoneVerified: false,
    preferredLocale: parsed.data.locale,
  });

  const welcomeBody =
    parsed.data.locale === "ar"
      ? `مرحباً ${user.fullName} في منصة خَتم! تم إنشاء حسابك بنجاح (${user.role === "artisan" ? "حساب ورشة وحرفي" : "حساب مقتني"}).`
      : `Welcome ${user.fullName} to KHATM! Your ${user.role} account is now active.`;

  const dispatched = await dispatchPhoneMessage({
    phoneE164: normalizedPhone.e164,
    channel: "whatsapp",
    body: welcomeBody,
  });

  recordPhoneMessage({
    recipientPhoneE164: normalizedPhone.e164,
    recipientName: user.fullName,
    channel: "whatsapp",
    direction: "outbound",
    templateKind: "welcome",
    body: welcomeBody,
    status: dispatched.status,
    provider: dispatched.provider,
    providerMessageId: dispatched.providerMessageId,
    sentByUserId: user.id,
    orderNumber: null,
  });

  const token = signSessionToken({ userId: user.id, role: user.role });
  const response = NextResponse.json(
    { ok: true, user: sanitizeUser(user) },
    { status: 201 },
  );
  response.cookies.set(buildSessionCookie(token));
  return response;
}
