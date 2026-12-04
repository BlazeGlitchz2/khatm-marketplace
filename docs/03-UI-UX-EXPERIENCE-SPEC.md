# 03 — UI & User Experience Master Specification (Khatm / خَتم)

## Visual Philosophy: Tactile Contemporary Egyptian Editorial
- Inspired by Hassan Fathy's New Gourna material truth and Ramses Wissa Wassef's craft ethos.
- Matte limestone canvas (`#F6F3EC`), pre-baked 128x128 mineral plaster noise at `2.5%` opacity (zero live SVG `feTurbulence`), `1px solid #DDD5C7` architectural hairline grids, `0px` photo radii with zero overlaid badges or stickers.
- Native 2026 motion: React/Next `<ViewTransition>` shared-element gallery morphs + Baseline 2026 CSS `animation-timeline: scroll()` / `view()` wrapped in `@supports` and `@media (prefers-reduced-motion: no-preference)`.

## 5 Top-Level Pillars (AR & EN)
1. **المقتنيات / Objects** (`/objects`)
2. **أطلس الحرف / Craft Atlas** (`/atlas`)
3. **الورش والحرفيون / Workshops** (`/workshops`)
4. **تجهيز وهدايا / Gihaz & Gifting** (`/gihaz`)
5. **تفصيل خاص / Commissions** (`/commissions`)

## Signature Pages & Baymard 2026 Ergonomics
1. **Editorial Homepage:** 65/35 Asymmetric Exhibition Hero, Architectural Provenance Grid (2-col hero piece + 1-col pieces), Interactive Nile Valley Craft Atlas, Maker's Hands & Transparent Pricing strip.
2. **Craft Inspector PDP:** 4-slot gallery (Daylight Hero, In-Scale with `cm` measurement toggle, 2.5x Macro Texture Loupe, Workshop Proof), button variant selectors (sold-out crossed out), upfront Egypt governorate Bosta shipping bar, All-In Protected Price popover, explicit Law 181/2018 return block + CPA `19588`, honest empty unboxing gallery state, mobile sticky thumb-zone bar (`>=48x48px`).
3. **Workshop Profile:** Scroll-driven 2px terracotta provenance thread, Verified Khatm Seal, heritage narrative, workshop pieces grid.
4. **7-Field Guest-First Egypt Checkout:** Full Name, Egyptian Mobile (`01X`), Governorate & District, Street/Building/Nearest Landmark (`علامة مميزة`), Optional Delivery Note, Payment Choice (Prepaid `-2%` first; COD confirmation/deposit gates), Confirm CTA + Art. 41 bespoke checkbox + unchecked PDPL marketing consent + Art. 37 disclosures.
5. **10-Second Workshop Studio (`/studio`):** Guided 4-slot photo sanitizer (`/api/uploads/sanitize`), Egyptian Arabic voice note + material/hours chips, interactive Take-Home Price Slider + steppers wired to `/api/studio/appraise` showing live Net / 10% Commission / 4.5% Buffer breakdown and editable AR/EN copy.
