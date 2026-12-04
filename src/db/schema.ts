import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  uuid,
  jsonb,
  vector,
  index,
  uniqueIndex,
  customType,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  authUserId: text("auth_user_id").notNull().unique(),
  email: text("email").unique(),
  passwordHash: text("password_hash"),
  role: text("role").notNull().default("buyer"), // buyer | artisan | curator | admin
  fullName: text("full_name").notNull(),
  phoneE164: text("phone_e164"),
  phoneVerified: boolean("phone_verified").notNull().default(false),
  status: text("status").notNull().default("active"), // active | suspended
  workshopSlug: text("workshop_slug"),
  preferredLocale: text("preferred_locale").notNull().default("ar"),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const workshops = pgTable("workshops", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerUserId: uuid("owner_user_id")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  slug: text("slug").notNull().unique(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  governorateCode: text("governorate_code").notNull(),
  craftSchoolAr: text("craft_school_ar").notNull(),
  craftSchoolEn: text("craft_school_en").notNull(),
  foundedYear: integer("founded_year").notNull(),
  isVerifiedSeal: boolean("is_verified_seal").notNull().default(false),
  commissionRateBps: integer("commission_rate_bps").notNull().default(1000), // 1000 = 10%
  kycStatus: text("kyc_status").notNull().default("pending"),
  payoutRail: text("payout_rail").notNull().default("wallet"), // wallet | bank | egypt_post
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "restrict" }),
    slug: text("slug").notNull().unique(),
    sku: text("sku").notNull().unique(),
    categorySlug: text("category_slug").notNull(),
    titleAr: text("title_ar").notNull(),
    titleEn: text("title_en").notNull(),
    descriptionAr: text("description_ar").notNull(),
    descriptionEn: text("description_en").notNull(),
    sellerNetPiasters: integer("seller_net_piasters").notNull(),
    commissionPiasters: integer("commission_piasters").notNull(),
    bufferPiasters: integer("buffer_piasters").notNull(),
    frontPricePiasters: integer("front_price_piasters").notNull(),
    isBespoke: boolean("is_bespoke").notNull().default(false),
    leadTimeDays: integer("lead_time_days").notNull().default(2),
    fragilityTier: text("fragility_tier").notNull().default("medium"),
    dimensionsCm: text("dimensions_cm").notNull(),
    status: text("status").notNull().default("published"),
    searchTsv: tsvector("search_tsv").generatedAlwaysAs(
      sql`to_tsvector('simple', coalesce("title_ar", '') || ' ' || coalesce("title_en", '') || ' ' || coalesce("description_ar", '') || ' ' || coalesce("description_en", ''))`,
    ),
    embedding: vector("embedding", { dimensions: 1024 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("products_embedding_ann").using(
      "lakebase_ann",
      table.embedding.op("vector_cosine_ops"),
    ),
  ],
);

export const priceHistory = pgTable("price_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  frontPricePiasters: integer("front_price_piasters").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow().notNull(),
});

export const marketComps = pgTable(
  "market_comps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    categorySlug: text("category_slug").notNull(),
    schoolAr: text("school_ar").notNull(),
    schoolEn: text("school_en").notNull(),
    minNetPiasters: integer("min_net_piasters").notNull(),
    medianNetPiasters: integer("median_net_piasters").notNull(),
    maxNetPiasters: integer("max_net_piasters").notNull(),
    keywordsText: text("keywords_text").notNull(),
    searchTsv: tsvector("search_tsv").generatedAlwaysAs(
      sql`to_tsvector('simple', coalesce("school_ar", '') || ' ' || coalesce("school_en", '') || ' ' || coalesce("keywords_text", ''))`,
    ),
    embedding: vector("embedding", { dimensions: 1024 }),
  },
  (table) => [
    index("market_comps_embedding_ann").using(
      "lakebase_ann",
      table.embedding.op("vector_cosine_ops"),
    ),
  ],
);

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  buyerUserId: uuid("buyer_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  governorateCode: text("governorate_code").notNull(),
  districtId: text("district_id").notNull(),
  paymentRail: text("payment_rail").notNull(), // prepaid_card_wallet | prepaid_instapay | cod
  status: text("status").notNull().default("PENDING_CONFIRMATION"),
  itemsFrontPiasters: integer("items_front_piasters").notNull(),
  shippingPiasters: integer("shipping_piasters").notNull(),
  codSurchargePiasters: integer("cod_surcharge_piasters").notNull().default(0),
  prepaidDiscountPiasters: integer("prepaid_discount_piasters").notNull().default(0),
  depositDuePiasters: integer("deposit_due_piasters").notNull().default(0),
  totalPiasters: integer("total_piasters").notNull(),
  hasBespokeItem: boolean("has_bespoke_item").notNull().default(false),
  art41AcceptedAt: timestamp("art41_accepted_at", { withTimezone: true }),
  art41PolicyVersion: text("art41_policy_version"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const paymobEvents = pgTable(
  "paymob_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    paymobTransactionId: text("paymob_transaction_id").notNull(),
    eventType: text("event_type").notNull(),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "restrict" }),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull(),
    hmacVerified: boolean("hmac_verified").notNull(),
    rawPayload: jsonb("raw_payload").notNull(),
    processedAt: timestamp("processed_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("paymob_tx_event_unique").on(
      table.paymobTransactionId,
      table.eventType,
    ),
  ],
);

/**
 * Append-only double-entry financial ledger (14-day settlement hold + refund reserve).
 */
export const payoutLedgers = pgTable("payout_ledgers", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "restrict" }),
  workshopId: uuid("workshop_id")
    .notNull()
    .references(() => workshops.id, { onDelete: "restrict" }),
  entryType: text("entry_type").notNull(), // seller_net_hold | commission | protection_buffer | payout_release | refund_claim
  amountPiasters: integer("amount_piasters").notNull(),
  holdReleasesAt: timestamp("hold_releases_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * PDPL Law 151/2020 & Decree 816/2025 marketing consent log (retained >= 3 years).
 */
export const consentLogs = pgTable("consent_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  subjectHash: text("subject_hash").notNull(),
  consentKind: text("consent_kind").notNull(), // marketing_whatsapp | marketing_email | art41_bespoke | cross_border_notice
  granted: boolean("granted").notNull(),
  ipHash: text("ip_hash").notNull(),
  policyVersion: text("policy_version").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Cybercrime Law No. 175 of 2018 Art. 2 append-only audit log (>= 180 days).
 */
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorId: text("actor_id").notNull(),
  action: text("action").notNull(),
  resourceType: text("resource_type").notNull(),
  resourceId: text("resource_id").notNull(),
  ipHash: text("ip_hash").notNull(),
  metadata: jsonb("metadata").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Egyptian phone messaging log (WhatsApp Cloud / Twilio SMS / KHATM Sandbox).
 */
export const phoneMessages = pgTable("phone_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  recipientPhoneE164: text("recipient_phone_e164").notNull(),
  recipientName: text("recipient_name"),
  channel: text("channel").notNull().default("whatsapp"), // whatsapp | sms
  direction: text("direction").notNull().default("outbound"), // outbound | inbound
  templateKind: text("template_kind").notNull().default("custom"),
  body: text("body").notNull(),
  status: text("status").notNull().default("queued_demo"), // sent | delivered | queued_demo | failed
  provider: text("provider").notNull().default("khatm_sandbox"), // meta_whatsapp | twilio_sms | khatm_sandbox
  providerMessageId: text("provider_message_id"),
  sentByUserId: text("sent_by_user_id"),
  orderNumber: text("order_number"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * One-time SMS/WhatsApp verification challenges for Egyptian +20 01X login & verification.
 */
export const otpChallenges = pgTable("otp_challenges", {
  id: uuid("id").defaultRandom().primaryKey(),
  phoneE164: text("phone_e164").notNull(),
  codeHash: text("code_hash").notNull(),
  purpose: text("purpose").notNull().default("login"), // login | register | verify_phone
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  consumedAt: timestamp("consumed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
