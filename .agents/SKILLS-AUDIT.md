# Vetted Agent Skills Audit Log (OWASP AST10)

Audited on: `2026-11-29` before vendoring into `.agents/skills/`.

| Skill | Upstream Source | Pinned Commit SHA | Scan Verdict | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `impeccable` | `https://github.com/pbakaus/impeccable` (local v4.8.0 + upstream check) | `89dd7ea1627fa5a68fc528212293fa9e46ee8972` | PASS | Anti-slop auditor & `DESIGN.md` / `craft-floor.md` floor |
| `hallmark` | `https://github.com/nutlope/hallmark` | `04977e15f3dfd6ee4b74c887dac3eb52665d6c92` | PASS | Single page-build anti-slop skill; defers to `DESIGN.md` |
| `paymob-integration` | `https://github.com/PaymobAccept/Paymob-AI-Integration-Skill` | `174b95ac5faca2eaae8a4941e5a1dfc1e1232680` | PASS | Official Paymob Intention API & 20-field HMAC-SHA512 reference |
| `security-audit` | `https://github.com/cloudflare/security-audit-skill` | `c1c8a8c1471069fb0e188eeaff69b8e8db6564a8` | PASS | 6-phase business-logic & auth auditor |
| `neon*` (7 skills) | `https://github.com/neondatabase/agent-skills` | `d3601d9e1f9398b96a1ee25047bafba5f04199eb` | PASS | Official Neon Postgres / Lakebase / Auth / Functions skills; STAGING-only |
| `egypt-commerce-compliance` | Internal workspace skill | Workspace HEAD | PASS | Custom Law 181/2018, PDPL 151/2020, Cybercrime 175/2018, CBE audit skill |

## AST10 Verification Notes
- Zero `curl | bash`, zero `base64 -d`, zero `.env.production` reads, zero credential exfiltration vectors found across `.agents/skills/**`.
- `.agents/mcp_config.json` pins Neon MCP exclusively to `<NEON_STAGING_PROJECT_ID>` with `readonly=true&secrets=none`.
- `.agents/hooks.json` blocks `.env.production` reads and `curl | sh` pipes.
