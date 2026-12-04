import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildSessionCookie,
  sanitizeUser,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { normalizeEgyptPhone } from "@/lib/phone-messaging";
import {
  findOrCreateUserByPhone,
  findUserByEmailOrPhone,
  updateUser,
  verifyOtpChallenge,
} from "@/lib/store";

export const runtime = "nodejs";

const passwordLoginSchema = z.object({
  mode: z.literal("password"),
  identifier: z.string().trim().min(3).max(160),
  password: z.string().min(4).max(128),
});

const otpLoginSchema = z.object({
  mode: z.literal("otp_verify"),
  phone: z.string().trim().min(9).max(24),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP code"),
  fullName: z.string().trim().max(120).optional(),
});

const loginSchema = z.discriminatedUnion("mode", [
  passwordLoginSchema,
  otpLoginSchema,
]);

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (parsed.data.mode === "password") {
    const user = findUserByEmailOrPhone(parsed.data.identifier);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid credentials / بيانات الدخول غير صحيحة" },
        { status: 401 },
      );
    }
    if (user.status !== "active") {
      return NextResponse.json(
        { error: "Account is suspended / الحساب موقوف مؤقتاً" },
        { status: 403 },
      );
    }

    updateUser(user.id, { lastLoginAt: new Date().toISOString() });
    const token = signSessionToken({ userId: user.id, role: user.role });
    const response = NextResponse.json({ ok: true, user: sanitizeUser(user) });
    response.cookies.set(buildSessionCookie(token));
    return response;
  }

  const normalized = normalizeEgyptPhone(parsed.data.phone);
  if (!normalized) {
    return NextResponse.json(
      { error: "Invalid Egyptian mobile number (01XXXXXXXXX)" },
      { status: 400 },
    );
  }

  const otpCheck = verifyOtpChallenge({
    phoneE164: normalized.e164,
    code: parsed.data.code,
  });

  if (!otpCheck.ok) {
    const errorMsg =
      otpCheck.reason === "expired"
        ? "OTP expired / انتهت صلاحية الرمز"
        : otpCheck.reason === "locked"
          ? "Too many attempts / تم تجاوز المحاولات"
          : "Incorrect OTP code / رمز التحقق غير صحيح";
    return NextResponse.json({ error: errorMsg }, { status: 401 });
  }

  const { user, created } = findOrCreateUserByPhone({
    phoneE164: normalized.e164,
    fullName: parsed.data.fullName,
  });

  if (user.status !== "active") {
    return NextResponse.json(
      { error: "Account is suspended / الحساب موقوف مؤقتاً" },
      { status: 403 },
    );
  }

  const token = signSessionToken({ userId: user.id, role: user.role });
  const response = NextResponse.json({
    ok: true,
    created,
    user: sanitizeUser(user),
  });
  response.cookies.set(buildSessionCookie(token));
  return response;
}
