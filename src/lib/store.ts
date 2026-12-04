import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { WORKSHOPS, type WorkshopProfile } from "@/data/catalog";
import {
  buildWhatsAppDeepLink,
  normalizeEgyptPhone,
  type MessageChannel,
  type MessageDirection,
  type MessageTemplateKind,
} from "@/lib/phone-messaging";

export type UserRole = "buyer" | "artisan" | "curator" | "admin";
export type OrderStatus =
  | "PENDING_CONFIRMATION"
  | "PENDING_WA_CONFIRMATION"
  | "AWAITING_20PCT_DEPOSIT"
  | "CONFIRMED_FOR_DISPATCH"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface StoreUser {
  id: string;
  authUserId: string;
  email: string | null;
  passwordHash: string;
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

export interface StoreOrder {
  orderNumber: string;
  buyerUserId: string | null;
  customerName: string;
  mobileE164: string;
  governorateCode: string;
  governorateNameAr: string;
  governorateNameEn: string;
  paymentChoice: "prepaid_instapay" | "prepaid_card_wallet" | "cod";
  status: OrderStatus;
  itemsCount: number;
  itemsSummaryAr: string;
  totalFrontEgp: number;
  shippingEgp: number;
  totalDueNowEgp: number;
  hasBespokeItem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StorePhoneMessage {
  id: string;
  recipientPhoneE164: string;
  recipientName: string;
  channel: MessageChannel;
  direction: MessageDirection;
  templateKind: MessageTemplateKind;
  body: string;
  status: "sent" | "delivered" | "queued_demo" | "failed";
  provider: "meta_whatsapp" | "twilio_sms" | "khatm_sandbox";
  providerMessageId: string | null;
  waDeepLink: string;
  sentByUserId: string | null;
  orderNumber: string | null;
  createdAt: string;
}

export interface StoreOtpChallenge {
  id: string;
  phoneE164: string;
  codeHash: string;
  purpose: "login" | "register" | "verify_phone";
  expiresAt: string;
  attempts: number;
  consumedAt: string | null;
  createdAt: string;
}

export interface WorkshopOverride {
  isVerifiedSeal: boolean;
  kycStatus: "verified" | "pending" | "paused";
  updatedAt: string;
}

export interface KhatmStoreData {
  users: StoreUser[];
  orders: StoreOrder[];
  messages: StorePhoneMessage[];
  otps: StoreOtpChallenge[];
  workshopOverrides: Record<string, WorkshopOverride>;
}

const g = globalThis as typeof globalThis & { __khatmStore?: KhatmStoreData };

function getStorePath(): string {
  if (process.env.KHATM_STORE_FILE) {
    return process.env.KHATM_STORE_FILE;
  }
  return process.env.VERCEL
    ? "/tmp/khatm-store.json"
    : path.join(process.cwd(), ".khatm-data/store.json");
}

function seedPasswordHash(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function hashOtpCode(phoneE164: string, code: string): string {
  const secret =
    process.env.KHATM_AUTH_SECRET ||
    "khatm-dev-session-secret-change-in-vercel";
  return crypto
    .createHmac("sha256", secret)
    .update(`${phoneE164}:${code}`)
    .digest("hex");
}

function createInitialStore(): KhatmStoreData {
  const now = new Date();
  const isoAgo = (hours: number) =>
    new Date(now.getTime() - hours * 3600 * 1000).toISOString();

  const adminPass = process.env.KHATM_ADMIN_PASSWORD || "KhatmAdmin#2026";

  const users: StoreUser[] = [
    {
      id: "usr-admin-01",
      authUserId: "auth-admin-01",
      email: "admin@khatm.eg",
      passwordHash: seedPasswordHash(adminPass),
      role: "admin",
      fullName: "م. كريم المنصوري",
      phoneE164: "+201001112233",
      phoneVerified: true,
      status: "active",
      workshopSlug: null,
      preferredLocale: "ar",
      lastLoginAt: isoAgo(1),
      createdAt: isoAgo(720),
    },
    {
      id: "usr-artisan-01",
      authUserId: "auth-artisan-01",
      email: "qarun@khatm.eg",
      passwordHash: seedPasswordHash("Artisan#2026"),
      role: "artisan",
      fullName: "الأسطى طارق أبو زيد",
      phoneE164: "+201112223344",
      phoneVerified: true,
      status: "active",
      workshopSlug: "warshat-qarun-fustat",
      preferredLocale: "ar",
      lastLoginAt: isoAgo(4),
      createdAt: isoAgo(620),
    },
    {
      id: "usr-buyer-01",
      authUserId: "auth-buyer-01",
      email: "sara@khatm.eg",
      passwordHash: seedPasswordHash("Buyer#2026"),
      role: "buyer",
      fullName: "سارة عبد الرحمن",
      phoneE164: "+201223334455",
      phoneVerified: true,
      status: "active",
      workshopSlug: null,
      preferredLocale: "ar",
      lastLoginAt: isoAgo(10),
      createdAt: isoAgo(480),
    },
    {
      id: "usr-artisan-02",
      authUserId: "auth-artisan-02",
      email: "khayamiya@khatm.eg",
      passwordHash: seedPasswordHash("Artisan#2026"),
      role: "artisan",
      fullName: "المعلم حسن السعيد",
      phoneE164: "+201554445566",
      phoneVerified: true,
      status: "active",
      workshopSlug: "beit-el-khayamiya",
      preferredLocale: "ar",
      lastLoginAt: isoAgo(18),
      createdAt: isoAgo(390),
    },
  ];

  const orders: StoreOrder[] = [
    {
      orderNumber: "KHM-482910",
      buyerUserId: "usr-buyer-01",
      customerName: "سارة عبد الرحمن",
      mobileE164: "+201223334455",
      governorateCode: "cairo",
      governorateNameAr: "القاهرة",
      governorateNameEn: "Cairo",
      paymentChoice: "prepaid_instapay",
      status: "CONFIRMED_FOR_DISPATCH",
      itemsCount: 2,
      itemsSummaryAr: "إبريق خزف قرية تونس مزجج ×1 · وسادة خيامية ×1",
      totalFrontEgp: 1567,
      shippingEgp: 75,
      totalDueNowEgp: 1595,
      hasBespokeItem: false,
      createdAt: isoAgo(28),
      updatedAt: isoAgo(6),
    },
    {
      orderNumber: "KHM-482944",
      buyerUserId: null,
      customerName: "نوران شريف",
      mobileE164: "+201098877665",
      governorateCode: "alexandria",
      governorateNameAr: "الإسكندرية",
      governorateNameEn: "Alexandria",
      paymentChoice: "cod",
      status: "AWAITING_20PCT_DEPOSIT",
      itemsCount: 1,
      itemsSummaryAr: "طقم صينية نحاس مطروق ملكي مفصل ×1",
      totalFrontEgp: 4250,
      shippingEgp: 95,
      totalDueNowEgp: 850,
      hasBespokeItem: true,
      createdAt: isoAgo(16),
      updatedAt: isoAgo(12),
    },
    {
      orderNumber: "KHM-482971",
      buyerUserId: "usr-buyer-01",
      customerName: "سارة عبد الرحمن",
      mobileE164: "+201223334455",
      governorateCode: "giza",
      governorateNameAr: "الجيزة",
      governorateNameEn: "Giza",
      paymentChoice: "prepaid_card_wallet",
      status: "SHIPPED",
      itemsCount: 1,
      itemsSummaryAr: "طبق فخار فيومي فيروزي ×1",
      totalFrontEgp: 540,
      shippingEgp: 75,
      totalDueNowEgp: 598,
      hasBespokeItem: false,
      createdAt: isoAgo(52),
      updatedAt: isoAgo(3),
    },
    {
      orderNumber: "KHM-482995",
      buyerUserId: null,
      customerName: "يوسف الديب",
      mobileE164: "+201145566778",
      governorateCode: "dakahlia",
      governorateNameAr: "الدقهلية",
      governorateNameEn: "Dakahlia",
      paymentChoice: "cod",
      status: "PENDING_WA_CONFIRMATION",
      itemsCount: 2,
      itemsSummaryAr: "حقيبة جلد طبيعي ×1 · فانوس نحاس مثقوب ×1",
      totalFrontEgp: 2680,
      shippingEgp: 110,
      totalDueNowEgp: 2810,
      hasBespokeItem: false,
      createdAt: isoAgo(2),
      updatedAt: isoAgo(2),
    },
  ];

  const msgDefs: Array<Omit<StorePhoneMessage, "id" | "waDeepLink">> = [
    {
      recipientPhoneE164: "+201223334455",
      recipientName: "سارة عبد الرحمن",
      channel: "whatsapp",
      direction: "outbound",
      templateKind: "order_dispatched",
      body: "أخبار سارة من خَتم! خرج طلبك KHM-482971 للتوصيل عبر الشحن المؤمّن إلى الجيزة.",
      status: "delivered",
      provider: "khatm_sandbox",
      providerMessageId: "seed-msg-01",
      sentByUserId: "usr-admin-01",
      orderNumber: "KHM-482971",
      createdAt: isoAgo(3),
    },
    {
      recipientPhoneE164: "+201098877665",
      recipientName: "نوران شريف",
      channel: "whatsapp",
      direction: "outbound",
      templateKind: "deposit_reminder",
      body: "تذكير لطيف من خَتم: لإتمام تجهيز القطعة المفصلة في طلبك KHM-482944 يرجى تأكيد دفعة الجدية (20%).",
      status: "queued_demo",
      provider: "khatm_sandbox",
      providerMessageId: "seed-msg-02",
      sentByUserId: "usr-admin-01",
      orderNumber: "KHM-482944",
      createdAt: isoAgo(11),
    },
    {
      recipientPhoneE164: "+201223334455",
      recipientName: "سارة عبد الرحمن",
      channel: "whatsapp",
      direction: "inbound",
      templateKind: "concierge_inquiry",
      body: "مساء الخير، هل يمكن شحن الطلب قبل الخميس بمناسبة السفر؟",
      status: "delivered",
      provider: "khatm_sandbox",
      providerMessageId: "seed-msg-03",
      sentByUserId: "usr-buyer-01",
      orderNumber: "KHM-482910",
      createdAt: isoAgo(5),
    },
    {
      recipientPhoneE164: "+201112223344",
      recipientName: "الأسطى طارق أبو زيد · ورشة قارون",
      channel: "sms",
      direction: "outbound",
      templateKind: "workshop_verified",
      body: "تم تفعيل دفعة مبيعات الأسبوع لورشة قارون للخزف وتحويل المستحقات الصافية.",
      status: "sent",
      provider: "khatm_sandbox",
      providerMessageId: "seed-msg-04",
      sentByUserId: "usr-admin-01",
      orderNumber: null,
      createdAt: isoAgo(20),
    },
  ];

  const messages: StorePhoneMessage[] = msgDefs.map((m, idx) => ({
    ...m,
    id: `msg-seed-0${idx + 1}`,
    waDeepLink: buildWhatsAppDeepLink(m.recipientPhoneE164, m.body),
  }));

  return {
    users,
    orders,
    messages,
    otps: [],
    workshopOverrides: {},
  };
}

function readStore(): KhatmStoreData {
  if (g.__khatmStore) {
    return g.__khatmStore;
  }
  const filePath = getStorePath();
  if (fs.existsSync(filePath)) {
    try {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as KhatmStoreData;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.orders)) {
        g.__khatmStore = parsed;
        return g.__khatmStore;
      }
    } catch {
      // Fall through to clean seed if unreadable
    }
  }

  const initial = createInitialStore();
  g.__khatmStore = initial;
  persistStore(initial);
  return initial;
}

function persistStore(store: KhatmStoreData): void {
  const filePath = getStorePath();
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Allow read-only containers to keep operating in memory
  }
}

export function resetStoreForTests(): void {
  g.__khatmStore = undefined;
}

export function listUsers(): StoreUser[] {
  return [...readStore().users];
}

export function findUserById(id: string): StoreUser | null {
  return readStore().users.find((u) => u.id === id) ?? null;
}

export function findUserByEmailOrPhone(identifier: string): StoreUser | null {
  const trimmed = identifier.trim().toLowerCase();
  const phone = normalizeEgyptPhone(identifier);
  return (
    readStore().users.find((u) => {
      if (u.email && u.email.toLowerCase() === trimmed) return true;
      if (phone && u.phoneE164 === phone.e164) return true;
      return false;
    }) ?? null
  );
}

export function findOrCreateUserByPhone(params: {
  phoneE164: string;
  fullName?: string;
  role?: "buyer" | "artisan";
}): { user: StoreUser; created: boolean } {
  const store = readStore();
  const existing = store.users.find((u) => u.phoneE164 === params.phoneE164);
  if (existing) {
    existing.phoneVerified = true;
    existing.lastLoginAt = new Date().toISOString();
    persistStore(store);
    return { user: existing, created: false };
  }

  const now = new Date().toISOString();
  const created: StoreUser = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    authUserId: `auth-${crypto.randomUUID().slice(0, 8)}`,
    email: null,
    passwordHash: seedPasswordHash(crypto.randomBytes(16).toString("hex")),
    role: params.role ?? "buyer",
    fullName:
      params.fullName?.trim() ||
      `عضو خَتم ${params.phoneE164.slice(-4)}`,
    phoneE164: params.phoneE164,
    phoneVerified: true,
    status: "active",
    workshopSlug: null,
    preferredLocale: "ar",
    lastLoginAt: now,
    createdAt: now,
  };
  store.users.unshift(created);
  persistStore(store);
  return { user: created, created: true };
}

export function createUser(input: {
  email?: string | null;
  passwordHash: string;
  role: "buyer" | "artisan";
  fullName: string;
  phoneE164: string | null;
  phoneVerified?: boolean;
  workshopSlug?: string | null;
  preferredLocale?: "ar" | "en";
}): StoreUser {
  const store = readStore();
  const now = new Date().toISOString();
  const created: StoreUser = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    authUserId: `auth-${crypto.randomUUID().slice(0, 8)}`,
    email: input.email ? input.email.trim().toLowerCase() : null,
    passwordHash: input.passwordHash,
    role: input.role,
    fullName: input.fullName.trim(),
    phoneE164: input.phoneE164,
    phoneVerified: Boolean(input.phoneVerified),
    status: "active",
    workshopSlug: input.workshopSlug ?? null,
    preferredLocale: input.preferredLocale ?? "ar",
    lastLoginAt: now,
    createdAt: now,
  };
  store.users.unshift(created);
  persistStore(store);
  return created;
}

export function updateUser(
  userId: string,
  patch: Partial<
    Pick<
      StoreUser,
      | "fullName"
      | "phoneE164"
      | "phoneVerified"
      | "role"
      | "status"
      | "preferredLocale"
      | "lastLoginAt"
    >
  >,
): StoreUser | null {
  const store = readStore();
  const target = store.users.find((u) => u.id === userId);
  if (!target) return null;
  Object.assign(target, patch);
  persistStore(store);
  return target;
}

export function createOtpChallenge(params: {
  phoneE164: string;
  purpose: "login" | "register" | "verify_phone";
}): { challenge: StoreOtpChallenge; plainCode: string } {
  const store = readStore();
  const plainCode = String(crypto.randomInt(100000, 999999));
  const now = Date.now();
  const challenge: StoreOtpChallenge = {
    id: `otp-${crypto.randomUUID().slice(0, 8)}`,
    phoneE164: params.phoneE164,
    codeHash: hashOtpCode(params.phoneE164, plainCode),
    purpose: params.purpose,
    expiresAt: new Date(now + 10 * 60 * 1000).toISOString(),
    attempts: 0,
    consumedAt: null,
    createdAt: new Date(now).toISOString(),
  };

  store.otps = store.otps.filter((o) => !o.consumedAt).slice(0, 50);
  store.otps.unshift(challenge);
  persistStore(store);
  return { challenge, plainCode };
}

export function verifyOtpChallenge(params: {
  phoneE164: string;
  code: string;
}): { ok: true } | { ok: false; reason: "not_found" | "expired" | "locked" | "mismatch" } {
  const store = readStore();
  const challenge = store.otps.find(
    (o) => o.phoneE164 === params.phoneE164 && !o.consumedAt,
  );
  if (!challenge) {
    return { ok: false, reason: "not_found" };
  }
  if (new Date(challenge.expiresAt).getTime() <= Date.now()) {
    return { ok: false, reason: "expired" };
  }
  if (challenge.attempts >= 5) {
    return { ok: false, reason: "locked" };
  }

  challenge.attempts += 1;
  const candidateHash = hashOtpCode(params.phoneE164, params.code.trim());
  const expectedBuf = Buffer.from(challenge.codeHash, "hex");
  const candidateBuf = Buffer.from(candidateHash, "hex");

  if (
    expectedBuf.length !== candidateBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, candidateBuf)
  ) {
    persistStore(store);
    return { ok: false, reason: "mismatch" };
  }

  challenge.consumedAt = new Date().toISOString();
  persistStore(store);
  return { ok: true };
}

export function listOrders(buyerFilter?: {
  userId?: string;
  phoneE164?: string | null;
}): StoreOrder[] {
  const orders = [...readStore().orders];
  if (!buyerFilter) return orders;
  return orders.filter(
    (o) =>
      (buyerFilter.userId && o.buyerUserId === buyerFilter.userId) ||
      (buyerFilter.phoneE164 && o.mobileE164 === buyerFilter.phoneE164),
  );
}

export function recordOrder(
  order: Omit<StoreOrder, "createdAt" | "updatedAt">,
): StoreOrder {
  const store = readStore();
  const now = new Date().toISOString();
  const created: StoreOrder = {
    ...order,
    createdAt: now,
    updatedAt: now,
  };
  store.orders.unshift(created);
  persistStore(store);
  return created;
}

export function updateOrderStatus(
  orderNumber: string,
  status: OrderStatus,
): StoreOrder | null {
  const store = readStore();
  const target = store.orders.find((o) => o.orderNumber === orderNumber);
  if (!target) return null;
  target.status = status;
  target.updatedAt = new Date().toISOString();
  persistStore(store);
  return target;
}

export function listMessages(filter?: {
  phoneE164?: string | null;
  userId?: string;
}): StorePhoneMessage[] {
  const msgs = [...readStore().messages];
  if (!filter) return msgs;
  return msgs.filter(
    (m) =>
      (filter.phoneE164 && m.recipientPhoneE164 === filter.phoneE164) ||
      (filter.userId && m.sentByUserId === filter.userId),
  );
}

export function recordPhoneMessage(
  msg: Omit<StorePhoneMessage, "id" | "waDeepLink" | "createdAt">,
): StorePhoneMessage {
  const store = readStore();
  const created: StorePhoneMessage = {
    ...msg,
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    waDeepLink: buildWhatsAppDeepLink(msg.recipientPhoneE164, msg.body),
    createdAt: new Date().toISOString(),
  };
  store.messages.unshift(created);
  if (store.messages.length > 500) {
    store.messages = store.messages.slice(0, 500);
  }
  persistStore(store);
  return created;
}

export function getMergedWorkshops(): Array<
  WorkshopProfile & {
    kycStatus: "verified" | "pending" | "paused";
    updatedAt: string | null;
  }
> {
  const overrides = readStore().workshopOverrides;
  return WORKSHOPS.map((w) => {
    const ov = overrides[w.slug];
    return {
      ...w,
      isVerifiedSeal: ov ? ov.isVerifiedSeal : w.isVerifiedSeal,
      kycStatus: ov ? ov.kycStatus : w.isVerifiedSeal ? "verified" : "pending",
      updatedAt: ov ? ov.updatedAt : null,
    };
  });
}

export function updateWorkshopOverride(
  slug: string,
  patch: { isVerifiedSeal: boolean; kycStatus: "verified" | "pending" | "paused" },
): ReturnType<typeof getMergedWorkshops>[number] | null {
  const exists = WORKSHOPS.some((w) => w.slug === slug);
  if (!exists) return null;
  const store = readStore();
  store.workshopOverrides[slug] = {
    isVerifiedSeal: patch.isVerifiedSeal,
    kycStatus: patch.kycStatus,
    updatedAt: new Date().toISOString(),
  };
  persistStore(store);
  return getMergedWorkshops().find((w) => w.slug === slug) ?? null;
}
