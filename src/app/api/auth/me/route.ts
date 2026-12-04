import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, sanitizeUser } from "@/lib/auth";
import { normalizeEgyptPhone } from "@/lib/phone-messaging";
import {
  findUserByEmailOrPhone,
  listMessages,
  listOrders,
  updateUser,
} from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      ordersCount: 0,
      messagesCount: 0,
    });
  }

  const orders = listOrders({ userId: user.id, phoneE164: user.phoneE164 });
  const messages = listMessages({
    userId: user.id,
    phoneE164: user.phoneE164,
  });

  return NextResponse.json({
    authenticated: true,
    user,
    ordersCount: orders.length,
    messagesCount: messages.length,
    orders,
    messages,
  });
}

const patchProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(9).max(24).optional(),
  preferredLocale: z.enum(["ar", "en"]).optional(),
});

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = patchProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const patch: {
    fullName?: string;
    phoneE164?: string;
    phoneVerified?: boolean;
    preferredLocale?: "ar" | "en";
  } = {};

  if (parsed.data.fullName) {
    patch.fullName = parsed.data.fullName;
  }
  if (parsed.data.preferredLocale) {
    patch.preferredLocale = parsed.data.preferredLocale;
  }
  if (parsed.data.phone) {
    const norm = normalizeEgyptPhone(parsed.data.phone);
    if (!norm) {
      return NextResponse.json(
        { error: "Invalid Egyptian mobile number (01XXXXXXXXX)" },
        { status: 400 },
      );
    }
    const other = findUserByEmailOrPhone(norm.e164);
    if (other && other.id !== user.id) {
      return NextResponse.json(
        { error: "Phone number already in use" },
        { status: 409 },
      );
    }
    patch.phoneE164 = norm.e164;
    if (norm.e164 !== user.phoneE164) {
      patch.phoneVerified = false;
    }
  }

  const updated = updateUser(user.id, patch);
  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, user: sanitizeUser(updated) });
}
