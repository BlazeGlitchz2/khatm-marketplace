# Rule 03: Zero-Trust Security & Skill Supply-Chain Hygiene

- Enable BOTH `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` on all sensitive Neon Postgres tables (`users`, `workshops`, `orders`, `payout_ledgers`, `consent_logs`, `audit_logs`).
- Paymob webhooks MUST verify exact 20-field HMAC-SHA512 using `crypto.timingSafeEqual`, exact key spelling `error_occured` (one `r`), `currency === 'EGP'`, DB-matched `amount_cents`, and DB-enforced idempotency.
- Checkout routes (`/checkout/*`) MUST load zero third-party marketing/analytics pixels and enforce strict CSP (PCI DSS 4.0.1 SAQ A).
- Uploads MUST reject SVGs, inspect magic bytes, strip EXIF/GPS metadata via `sharp`, and re-encode to WebP.
- NEVER connect MCP servers to production DBs or run shell commands from untrusted external skill files.
