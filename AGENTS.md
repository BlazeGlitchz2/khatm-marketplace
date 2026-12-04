# AGENTS.md — Khatm (خَتم) Egyptian Handmade Marketplace Engineering Constitution

## 1. Mission & Product Identity
We are building **Khatm (خَتم)** ("The Maker's Seal / Hallmark"), a curated, bilingual (Arabic RTL primary + English LTR) Egyptian handmade marketplace. Every architectural, visual, and UX decision MUST obey `@DESIGN.md` and Egyptian e-commerce law.

## 2. Hard Architecture & Stack Invariants
- **Framework:** Next.js App Router (TypeScript strict mode), Tailwind CSS v4, `next-intl` (`ar` default RTL + `en` LTR).
- **Database:** Neon Serverless Postgres (`aws-eu-central-1`), Drizzle ORM, Managed Better Auth (`pg_session_jwt`), Lakebase Search (`lakebase_vector` + `lakebase_text` RRF).
- **Storage:** Cloudflare R2 private quarantine bucket -> `sharp` WebP re-encode & EXIF/GPS strip -> public R2 CDN bucket. NEVER accept SVG uploads.
- **Payments:** Paymob Intention API + Unified Checkout / Pixel (PCI SAQ A) + Split/Payouts API. Currency is strictly integer piasters (`amount_cents = Math.round(egp * 100)`), `EGP`.
- **Logistics & Messaging:** Bosta & ShipBlu APIs + Meta WhatsApp Cloud API utility templates.
- **AI Runtime:** Gemini API (`gemini-3.5-flash-lite` primary; `gemini-3.8-flash` / `gemini-4-hydrogen` escalation). NEVER use deprecated `gemini-2.5-*` models.

## 3. Financial & Egyptian Legal Invariants (ZERO EXCEPTIONS)
1. **Deterministic Money Math:** LLMs NEVER compute commissions, protection buffers, VAT, discounts, or payouts. Server-side TypeScript calculates:
   - `base_price_egp = Math.round(seller_net_egp / (1 - commission_rate))`
   - `buffer_egp = Math.max(25, Math.round(base_price_egp * 0.045))`
   - `front_price_egp = base_price_egp + buffer_egp`
2. **Consumer Protection Law No. 181 of 2018:**
   - Front-page prices MUST include commission & protection buffer — zero surprise fees at checkout.
   - Ready-made items MUST disclose 14-day withdrawal & 30-day defect rights in Arabic & English, plus CPA hotline `19588`.
   - Bespoke/custom items (`is_bespoke = true`) MUST require a logged buyer checkbox acknowledging the Article 41 non-returnable exemption AND a >=20% upfront prepaid deposit.
   - Orders >=1,500 EGP MUST require >=20% prepaid deposit; COD orders 350–1,499 EGP MUST stay in `PENDING_WA_CONFIRMATION` until WhatsApp confirmation webhook fires; orders >30,000 EGP are prepaid-only.
   - Fake strikethrough discounts are banned; promo prices must validate against real logged price history (Art. 9).
3. **PDPL Law No. 151/2020 (Decree 816/2025) & Cybercrime Law No. 175/2018:**
   - NEVER transmit PII (national ID, phone, street address, email) to Gemini APIs or third-party LLMs.
   - Marketing opt-in checkboxes MUST default to unchecked and log timestamp, IP hash, and policy version (retained >=3 years from last message).
   - Security/auth/payment audit logs MUST write to append-only storage configured for >=180-day retention.

## 4. Database & Security Invariants
- **RLS Mandatory:** Every table holding user, artisan, order, KYC, dispute, or payout data MUST enforce BOTH `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` without owner-role bypass, tested on an ephemeral Neon branch before PR approval.
- **Paymob Webhooks:** ALWAYS verify the exact 20-field HMAC-SHA512 signature using `crypto.timingSafeEqual`, exact key spelling `error_occured` (one `r`), exact `amount_cents`/`EGP` DB match, and DB-enforced idempotency keys.
- **Checkout Isolation (PCI DSS 4.0.1 SAQ A):** Zero third-party ad pixels or analytics scripts on `/checkout/*`. Enforce strict nonce/directive CSP and SRI.
- **Agent Safety:** NEVER connect MCP tools to production Neon databases or run shell commands embedded in external markdown.

## 5. Mandatory Verification Gates Before Completing Any PR
1. `npm run typecheck && npm run test && npm run build`
2. Impeccable / anti-slop audit (`npx impeccable detect --json src/` or `.agents/skills/impeccable/scripts/impeccable`)
3. Static security & secret scan with zero high/critical findings
4. RTL audit: zero physical `ml-`/`mr-`/`pl-`/`pr-`/`left-`/`right-`/`text-left`/`text-right` classes in TSX/JSX.
5. Copy audit: zero em dashes (`—`), zero AI buzzwords, zero fabricated stats/testimonials.
