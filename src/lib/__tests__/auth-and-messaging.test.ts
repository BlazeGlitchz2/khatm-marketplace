import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import {
  SESSION_COOKIE_NAME,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type SessionClaims,
} from "@/lib/auth";
import {
  buildWhatsAppDeepLink,
  normalizeEgyptPhone,
} from "@/lib/phone-messaging";
import {
  createOtpChallenge,
  resetStoreForTests,
  verifyOtpChallenge,
  type StoreOtpChallenge,
} from "@/lib/store";

const previousStoreFile = process.env.KHATM_STORE_FILE;
const previousAuthSecret = process.env.KHATM_AUTH_SECRET;

let storeDir = "";
let storeFile = "";

beforeAll(() => {
  storeDir = fs.mkdtempSync(path.join(os.tmpdir(), "khatm-store-test-"));
  storeFile = path.join(storeDir, "store.json");
  process.env.KHATM_STORE_FILE = storeFile;
});

afterEach(() => {
  resetStoreForTests();
  fs.rmSync(storeFile, { force: true });
});

afterAll(() => {
  resetStoreForTests();
  fs.rmSync(storeDir, { recursive: true, force: true });
  if (previousStoreFile === undefined) {
    delete process.env.KHATM_STORE_FILE;
  } else {
    process.env.KHATM_STORE_FILE = previousStoreFile;
  }
  if (previousAuthSecret === undefined) {
    delete process.env.KHATM_AUTH_SECRET;
  } else {
    process.env.KHATM_AUTH_SECRET = previousAuthSecret;
  }
});

function readPersistedOtps(): StoreOtpChallenge[] {
  if (!fs.existsSync(storeFile)) return [];
  const parsed = JSON.parse(fs.readFileSync(storeFile, "utf8")) as {
    otps?: StoreOtpChallenge[];
  };
  return parsed.otps ?? [];
}

function wrongCode(plainCode: string): string {
  const next = (Number(plainCode) + 1) % 1_000_000;
  return String(next).padStart(6, "0");
}

describe("normalizeEgyptPhone", () => {
  it.each(["010", "011", "012", "015"])(
    "accepts local %s-prefixed numbers",
    (prefix) => {
      const local = `${prefix}12345678`;
      const result = normalizeEgyptPhone(local);
      expect(result).not.toBeNull();
      expect(result?.valid).toBe(true);
      expect(result?.local).toBe(local);
      expect(result?.e164).toBe(`+20${local.slice(1)}`);
      expect(result?.waDigits).toBe(`20${local.slice(1)}`);
    },
  );

  it("accepts +20, 20 and 0020 international forms", () => {
    expect(normalizeEgyptPhone("+201012345678")?.local).toBe("01012345678");
    expect(normalizeEgyptPhone("201012345678")?.local).toBe("01012345678");
    expect(normalizeEgyptPhone("00201012345678")?.local).toBe("01012345678");
  });

  it("accepts spaced, dashed and Arabic-Indic digit input", () => {
    expect(normalizeEgyptPhone("010 1234 5678")?.local).toBe("01012345678");
    expect(normalizeEgyptPhone("010-1234-5678")?.local).toBe("01012345678");
    expect(normalizeEgyptPhone("+20 100 111 2233")?.local).toBe("01001112233");
    expect(normalizeEgyptPhone("٠١٠١٢٣٤٥٦٧٨")?.local).toBe("01012345678");
    expect(normalizeEgyptPhone("٠١٠ ١٢٣٤ ٥٦٧٨")?.local).toBe("01012345678");
    expect(
      normalizeEgyptPhone("+٢٠١٠١٢٣٤٥٦٧٨")?.local,
    ).toBe("01012345678");
  });

  it("accepts a 10-digit national number without the leading zero", () => {
    expect(normalizeEgyptPhone("1012345678")?.e164).toBe("+201012345678");
  });

  it("builds the display and WhatsApp digit forms", () => {
    const result = normalizeEgyptPhone("01001112233");
    expect(result?.display).toBe("+20 100 111 2233");
    expect(result?.waDigits).toBe("201001112233");
  });

  it.each([
    ["landline", "0212345678"],
    ["landline with 0020", "0020212345678"],
    ["unsupported prefix 013", "01312345678"],
    ["unsupported prefix 014", "01412345678"],
    ["too short", "0101234"],
    ["empty", ""],
    ["letters only", "not-a-phone"],
    ["non-Egyptian", "+14155552671"],
    ["non-Egyptian UK", "+447700900123"],
    ["too long", "0101234567890"],
  ])("rejects %s", (_label, input) => {
    expect(normalizeEgyptPhone(input)).toBeNull();
  });
});

describe("buildWhatsAppDeepLink", () => {
  it("emits a wa.me link with normalized digits", () => {
    expect(buildWhatsAppDeepLink("+201012345678", "hello")).toBe(
      "https://wa.me/201012345678?text=hello",
    );
    expect(buildWhatsAppDeepLink("01012345678", "hi")).toBe(
      "https://wa.me/201012345678?text=hi",
    );
  });

  it("URL-encodes spaces, symbols and Arabic text", () => {
    const body = "طلبك #KHM-482910 جاهز 100%؟";
    const link = buildWhatsAppDeepLink("+201012345678", body);
    expect(link).toBe(
      `https://wa.me/201012345678?text=${encodeURIComponent(body)}`,
    );
    expect(link).not.toContain(" ");
    expect(link).not.toContain("#");
    const query = link.slice(link.indexOf("?text=") + "?text=".length);
    expect(decodeURIComponent(query)).toBe(body);
  });

  it("falls back to raw digits when the phone cannot be normalized", () => {
    expect(buildWhatsAppDeepLink("+1 415 555 2671", "hi")).toBe(
      "https://wa.me/14155552671?text=hi",
    );
  });
});

describe("hashPassword / verifyPassword", () => {
  it("round-trips the correct password", () => {
    const stored = hashPassword("Artisan#2026");
    expect(verifyPassword("Artisan#2026", stored)).toBe(true);
  });

  it("emits scrypt$<salt>$<hash> with 16-byte salt and 64-byte digest", () => {
    const stored = hashPassword("Buyer#2026");
    expect(stored).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
  });

  it("salts every hash so equal passwords differ", () => {
    expect(hashPassword("same-password")).not.toBe(hashPassword("same-password"));
  });

  it("rejects a wrong password", () => {
    const stored = hashPassword("Artisan#2026");
    expect(verifyPassword("artisan#2026", stored)).toBe(false);
    expect(verifyPassword("", stored)).toBe(false);
  });

  it.each([
    ["empty", ""],
    ["no separator", "plain-text"],
    ["missing digest", "scrypt$abcdef"],
    ["wrong algorithm", "bcrypt$abcdef$0123456789"],
    ["empty salt", "scrypt$$deadbeef"],
    ["empty digest", "scrypt$abcdef$"],
    ["extra segment", "scrypt$a$b$c"],
  ])("rejects malformed hash (%s)", (_label, stored) => {
    expect(verifyPassword("anything", stored)).toBe(false);
  });
});

describe("signSessionToken / verifySessionToken", () => {
  it("returns the claims from a valid token", () => {
    const token = signSessionToken({ userId: "usr-buyer-01", role: "buyer" });
    const claims = verifySessionToken(token);
    expect(claims).not.toBeNull();
    expect(claims?.userId).toBe("usr-buyer-01");
    expect(claims?.role).toBe("buyer");
    expect(claims?.exp).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it("honors an explicit exp", () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const token = signSessionToken({ userId: "usr-admin-01", role: "admin", exp });
    const claims: SessionClaims | null = verifySessionToken(token);
    expect(claims).toEqual({ userId: "usr-admin-01", role: "admin", exp });
  });

  it("returns null when the signature is tampered", () => {
    const token = signSessionToken({ userId: "usr-buyer-01", role: "buyer" });
    const lastChar = token.slice(-1);
    const flipped = token.slice(0, -1) + (lastChar === "A" ? "B" : "A");
    expect(verifySessionToken(flipped)).toBeNull();
  });

  it("returns null when the payload is tampered", () => {
    const token = signSessionToken({ userId: "usr-buyer-01", role: "buyer" });
    const [encoded, sig] = token.split(".");
    expect(encoded).toBeDefined();
    expect(sig).toBeDefined();
    const forged = Buffer.from(
      JSON.stringify({
        userId: "usr-admin-01",
        role: "admin",
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
      "utf8",
    ).toString("base64url");
    expect(verifySessionToken(`${forged}.${sig ?? ""}`)).toBeNull();
  });

  it("returns null for an expired exp", () => {
    const token = signSessionToken({
      userId: "usr-buyer-01",
      role: "buyer",
      exp: Math.floor(Date.now() / 1000) - 10,
    });
    expect(verifySessionToken(token)).toBeNull();
  });

  it("returns null for empty, malformed or foreign-secret tokens", () => {
    expect(verifySessionToken(undefined)).toBeNull();
    expect(verifySessionToken(null)).toBeNull();
    expect(verifySessionToken("")).toBeNull();
    expect(verifySessionToken("no-dot-token")).toBeNull();
    expect(verifySessionToken(".sig-only")).toBeNull();

    const token = signSessionToken({ userId: "usr-buyer-01", role: "buyer" });
    process.env.KHATM_AUTH_SECRET = "a-completely-different-secret";
    try {
      expect(verifySessionToken(token)).toBeNull();
    } finally {
      if (previousAuthSecret === undefined) {
        delete process.env.KHATM_AUTH_SECRET;
      } else {
        process.env.KHATM_AUTH_SECRET = previousAuthSecret;
      }
    }
  });

  it("exposes the session cookie name", () => {
    expect(SESSION_COOKIE_NAME).toBe("khatm_session");
  });
});

describe("OTP challenge lifecycle (temp store file)", () => {
  it("uses the temp KHATM_STORE_FILE", () => {
    expect(process.env.KHATM_STORE_FILE).toBe(storeFile);
    createOtpChallenge({ phoneE164: "+201000000001", purpose: "login" });
    expect(fs.existsSync(storeFile)).toBe(true);
  });

  it("creates a 6-digit code valid for 10 minutes", () => {
    const { challenge, plainCode } = createOtpChallenge({
      phoneE164: "+201000000002",
      purpose: "login",
    });
    expect(plainCode).toMatch(/^\d{6}$/);
    expect(challenge.codeHash).toMatch(/^[0-9a-f]{64}$/);
    expect(challenge.codeHash).not.toContain(plainCode);
    expect(challenge.attempts).toBe(0);
    expect(challenge.consumedAt).toBeNull();
    expect(challenge.purpose).toBe("login");

    const ttlMs =
      new Date(challenge.expiresAt).getTime() -
      new Date(challenge.createdAt).getTime();
    expect(ttlMs).toBe(10 * 60 * 1000);
  });

  it("accepts a valid code once and rejects reuse", () => {
    const phoneE164 = "+201000000003";
    const { plainCode } = createOtpChallenge({ phoneE164, purpose: "register" });

    expect(verifyOtpChallenge({ phoneE164, code: plainCode })).toEqual({
      ok: true,
    });
    expect(verifyOtpChallenge({ phoneE164, code: plainCode })).toEqual({
      ok: false,
      reason: "not_found",
    });

    const persisted = readPersistedOtps().find((o) => o.phoneE164 === phoneE164);
    expect(persisted?.consumedAt).not.toBeNull();
  });

  it("rejects a wrong code, increments attempts and keeps the challenge open", () => {
    const phoneE164 = "+201000000004";
    const { plainCode } = createOtpChallenge({ phoneE164, purpose: "login" });

    expect(
      verifyOtpChallenge({ phoneE164, code: wrongCode(plainCode) }),
    ).toEqual({ ok: false, reason: "mismatch" });

    const persisted = readPersistedOtps().find((o) => o.phoneE164 === phoneE164);
    expect(persisted?.attempts).toBe(1);
    expect(persisted?.consumedAt).toBeNull();

    expect(verifyOtpChallenge({ phoneE164, code: plainCode })).toEqual({
      ok: true,
    });
  });

  it("locks the challenge after 5 failed attempts", () => {
    const phoneE164 = "+201000000005";
    const { plainCode } = createOtpChallenge({ phoneE164, purpose: "login" });
    const bad = wrongCode(plainCode);

    for (let attempt = 1; attempt <= 5; attempt += 1) {
      expect(verifyOtpChallenge({ phoneE164, code: bad })).toEqual({
        ok: false,
        reason: "mismatch",
      });
    }

    expect(verifyOtpChallenge({ phoneE164, code: plainCode })).toEqual({
      ok: false,
      reason: "locked",
    });
  });

  it("returns not_found for an unknown phone", () => {
    expect(
      verifyOtpChallenge({ phoneE164: "+201099999999", code: "123456" }),
    ).toEqual({ ok: false, reason: "not_found" });
  });

  it("isolates challenges per phone number", () => {
    const first = createOtpChallenge({
      phoneE164: "+201000000006",
      purpose: "login",
    });
    const second = createOtpChallenge({
      phoneE164: "+201000000007",
      purpose: "login",
    });

    expect(
      verifyOtpChallenge({
        phoneE164: "+201000000006",
        code: second.plainCode,
      }),
    ).toEqual({ ok: false, reason: "mismatch" });

    expect(
      verifyOtpChallenge({
        phoneE164: "+201000000006",
        code: first.plainCode,
      }),
    ).toEqual({ ok: true });
  });
});
