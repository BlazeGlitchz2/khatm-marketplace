---
name: egypt-commerce-compliance
description: Audits Next.js storefront code, checkout flows, consent schemas, and Arabic/English legal policy pages for technical compliance with Egyptian Consumer Protection Law 181/2018, PDPL 151/2020 (Decree 816/2025), Anti-Cybercrime Law 175/2018, CBE payment rules, and ETA tax invoicing. Activate when editing checkout, pricing, returns, privacy, cookies, marketing consent, or policy pages.
---

# Egypt E-Commerce Legal-Engineering Audit Procedure

> IMPORTANT: Automated checks catch code/UX violations only; final legal sign-off MUST be performed by licensed Egyptian legal counsel.

## Step 1: Consumer Protection Law No. 181 of 2018 Check
1. Inspect product detail pages and checkout routes (`src/app/[locale]/objects/**`, `src/app/[locale]/checkout/**`):
   - Confirm Arabic UI renders supplier legal name, Egyptian physical address, Commercial Register, Tax Card number, all-in EGP price, shipping cost, delivery estimate, and return policy link BEFORE final order submit (Art. 37).
   - Confirm zero hidden fees are added after cart review.
   - Confirm `isBespoke === true` items render a required, unchecked buyer checkbox citing Article 41 non-returnable custom goods and store `{ orderId, acceptedAt, policyVersion }` in Postgres.
   - Confirm ready-made return copy specifies **14 days** from receipt (NOT 7 days) and **7-day** refund processing post-return, plus **30 days** free return for defects (Arts. 17, 21, 40), and includes CPA hotline `19588`.
   - Confirm promotional strikethrough pricing validates against historical `price_history` records (Art. 9).

## Step 2: PDPL Law No. 151 of 2020 & Decree 816/2025 Check
1. Inspect signup, checkout, cookie/analytics, and AI routes:
   - Confirm NO customer PII (national ID, phone, email, home address) is sent to Gemini or external LLM payloads.
   - Confirm promotional email/WhatsApp marketing consent checkboxes are separate from Terms acceptance, UNCHECKED by default, and persisted in `consent_logs` with 3-year retention metadata.
   - Confirm Privacy Policy names the registered DPO contact and lists exact foreign cloud hosting countries (Germany/EU for Neon `aws-eu-central-1`, Cloudflare global edge, anonymized Gemini processing) for PDPC cross-border transfer disclosure.
   - Confirm account/privacy policy exposes data access, correction, and deletion request flows.

## Step 3: Anti-Cybercrime Law 175/2018 & CBE Boundaries Check
1. Inspect logging middleware and wallet/ledger code:
   - Confirm auth, IP, admin mutation, and payment webhook logs stream to append-only storage with >=180-day retention policy configured (Art. 2).
   - Confirm ZERO custodial consumer wallet top-up or peer-to-peer balance transfer code exists (all card/wallet/split/payout flows MUST route through CBE-licensed Paymob APIs in EGP only).

## Output
Emit a checklist marking each statute item `PASS` or `FAIL` with exact `file:line` references and required code changes.
