import crypto from "node:crypto";
import { cookies } from "next/headers";
import { findUserById, type StoreUser, type UserRole } from "@/lib/store";

export const SESSION_COOKIE_NAME = "khatm_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

export interface SessionClaims {
  userId: string;
  role: UserRole;
  exp: number;
}

export interface SafeUser {
  id: string;
  authUserId: string;
  email: string | null;
  role: UserRole;
  fullName: string;
  phoneE164: string | null;
  phoneVerified: boolean;
  status: "active" | "suspended";
  workshopSlug: string | null;
  preferredLocale: "ar" | "en";
  lastLoginAt: string | null;
  createdAt: string;
}

function getAuthSecret(): string {
  return (
    process.env.KHATM_AUTH_SECRET ||
    "khatm-dev-session-secret-change-in-vercel"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const salt = parts[1];
  const expectedHex = parts[2];
  if (!salt || !expectedHex) return false;

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, expectedBuf.length);
  if (expectedBuf.length !== derivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, derivedBuf);
}

export function signSessionToken(payload: {
  userId: string;
  role: UserRole;
  exp?: number;
}): string {
  const claims: SessionClaims = {
    userId: payload.userId,
    role: payload.role,
    exp:
      payload.exp ??
      Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(claims), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined | null,
): SessionClaims | null {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;

  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<SessionClaims>;
    if (
      !parsed.userId ||
      !parsed.role ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return {
      userId: parsed.userId,
      role: parsed.role,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function buildSessionCookie(token: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function sanitizeUser(user: StoreUser): SafeUser {
  const { passwordHash: _omitted, ...safe } = user;
  void _omitted;
  return safe;
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const claims = verifySessionToken(raw);
  if (!claims) return null;

  const user = findUserById(claims.userId);
  if (!user || user.status !== "active") {
    return null;
  }
  return sanitizeUser(user);
}
