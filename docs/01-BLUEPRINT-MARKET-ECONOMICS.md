# 01 — Market Economics, Unit Economics & Egyptian Regulatory Summary (Khatm / خَتم)

## Positioning
**Khatm (خَتم)** — "The Maker's Seal / Hallmark": curated fixed-price handmade-in-Egypt marketplace bridging heritage workshops (Fustat & Tunis Village ceramics, El-Khayamiya, Akhmim handloomed textiles, Nubian basketry, Cairo leather, El-Sagha brass, Assiut Tally) to Cairo, Alexandria, and diaspora buyers.

## All-In Protected Pricing Math (Integer Piasters / Whole EGP)
- Seller enters target net payout (`seller_net_egp`).
- `commission_rate = 0.10` (or `0.08` for verified high-volume workshops).
- `base_price_egp = Math.round(seller_net_egp / (1 - commission_rate))`
- `buffer_egp = Math.max(25, Math.round(base_price_egp * 0.045))`
- `front_price_egp = base_price_egp + buffer_egp` (displayed upfront on every product card, zero checkout add-on surprises).

## COD Risk Control Gates (Bosta & ShipBlu Rates)
- **Micro (<350 EGP):** Prepaid default; `+25 EGP` COD fee if buyer selects COD.
- **Entry (350–699 EGP):** Mandatory WhatsApp one-tap confirmation (`PENDING_WA_CONFIRMATION`) before dispatch.
- **Core (700–1,499 EGP):** Mandatory WhatsApp confirmation + `-2%` instant prepaid incentive.
- **High-Ticket (>=1,500 EGP) & Bespoke (`is_bespoke = true`):** Mandatory `20%` InstaPay/Wallet deposit applied to order total + logged Law 181/2018 Art. 41 checkbox for bespoke items.
- **Above 30,000 EGP:** Prepaid-only (exceeds Bosta COD cap).
- **Published Bosta Zones:** Cairo `97 EGP`, Alexandria `102 EGP`, Delta/Canal `110 EGP`, Upper Egypt/Red Sea `124 EGP` (RTO `87 EGP`, CRP `107 EGP`).

## Egyptian Legal Compliance Pillars
1. **Consumer Protection Law No. 181 of 2018:** Arabic pre-contractual disclosures (Art. 37), written confirmation (Art. 38), 14-day ready-made withdrawal / 7-day refund (Arts. 17 & 40), 30-day free defect replacement (Art. 21), Art. 41 bespoke exemption checkbox, CPA hotline `19588`, banned fake strikethroughs (Art. 9).
2. **PDPL Law No. 151 of 2020 & Decree No. 816/2025:** Mandatory PDPC-accredited DPO + Controller/Cross-Border licenses; Neon hosted in `aws-eu-central-1` (Frankfurt EU); unchecked marketing consent logged for >=3 years; 72-hour breach workflow; zero PII to Gemini.
3. **CBE PSP Rules (June 2025):** Standard Egyptian LLC; all card/Meeza/wallet/split/payout flows delegated to CBE-licensed Paymob (zero custodial wallet code).
4. **Anti-Cybercrime Law No. 175 of 2018:** Append-only >=180-day auth, IP, and payment audit logs.
5. **Tax & Law No. 6 of 2025:** Turnover tax bands (0.4%–1.5% up to 20M EGP) + 14% VAT above 500k EGP commission revenue + ETA e-Invoicing / e-Receipt integration.
