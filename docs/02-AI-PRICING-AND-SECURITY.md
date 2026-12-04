# 02 — Multimodal AI Valuation & Zero-Trust Security Specification (Khatm / خَتم)

## Multimodal Valuation Pipeline (Gemini 3.5 Flash-Lite / 4 Hydrogen)
- **Primary Model:** `gemini-3.5-flash-lite` (85% of listings + Egyptian Arabic voice-note intake); `gemini-4-hydrogen` / `gemini-3.8-flash` for high-value >2,000 EGP escalation. Never use deprecated `gemini-2.5-*`.
- **Upload Quarantine:** Presigned R2 `PUT` -> `sharp` magic-byte check, SVG rejection, EXIF/GPS strip, WebP re-encode -> public CDN.
- **Hybrid RAG:** Neon Lakebase Search (`lakebase_vector` + `lakebase_text`) RRF over Egyptian craft benchmarks (`market_comps`).
- **OWASP LLM Top 10:2025 Defenses:** Isolate seller inputs & image OCR inside `<untrusted_seller_input>` tags, strip all PII (`LLM02`), validate output strictly with Zod (`LLM05`), clamp outlier valuations against category percentiles, and compute all commissions/buffers/VAT deterministically in TypeScript (`LLM06`).

## 6-Layer Security Architecture
1. **Neon Postgres FORCE RLS:** `ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY` on `users`, `workshops`, `orders`, `payout_ledgers`, `consent_logs`, `audit_logs`.
2. **Paymob 20-Field HMAC-SHA512:** Concatenate exact 20 keys from `obj` (including `error_occured` with one `r`), `crypto.timingSafeEqual`, integer `amount_cents`, `currency === 'EGP'`, DB idempotency key `(paymob_transaction_id, event_type)`.
3. **PCI DSS 4.0.1 SAQ A:** Zero marketing/analytics pixels on `/checkout/*`, strict CSP + SRI.
4. **Media Pipeline:** Reject SVGs, strip EXIF/GPS, cap 10MB.
5. **Append-Only Ledgers:** Double-entry payout ledgers + 14-day settlement hold before workshop payout.
6. **180-Day Audit Logging & CI Gates:** `typecheck`, unit tests, impeccable anti-slop detector, static security/secret scans.
