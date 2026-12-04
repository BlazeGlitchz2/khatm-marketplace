# Rule 02: Deterministic Egypt Money Math & Statutory Compliance

- Currency is integer piasters (`amount_cents = Math.round(egp * 100)`), `EGP`.
- Server-side TypeScript ONLY computes `basePriceEgp = Math.round(sellerNetEgp / (1 - commissionRate))`, `bufferEgp = Math.max(25, Math.round(basePriceEgp * 0.045))`, `frontPriceEgp = basePriceEgp + bufferEgp`.
- Enforce Law 181/2018: all-in front-page price (no checkout add-on surprises), 14-day ready-made withdrawal / 7-day refund / 30-day defect disclosure + CPA hotline `19588`, mandatory unchecked Art. 41 bespoke checkbox + >=20% deposit for custom or >=1,500 EGP orders, COD >30,000 EGP forbidden.
- Enforce PDPL 151/2020 (Decree 816/2025): zero PII to Gemini/LLMs, separate unchecked marketing consent logs (3-year retention), EU Frankfurt Neon hosting disclosure.
- Enforce Cybercrime Law 175/2018: append-only >=180-day audit logging.
