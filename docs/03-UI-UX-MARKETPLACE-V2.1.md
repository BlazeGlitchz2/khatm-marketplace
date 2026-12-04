# KHATM (خَتم) — Multi-Seller Marketplace UI & UX Master Blueprint (v2.1)

**Visual Reference File:** `docs/assets/UI-concept-marketplace-v2.1.png`
**Aesthetic Direction:** Sunlit Living Heritage Marketplace (Bright Egyptian Daylight + Real Regional Craft Pigments + Soft Rounded Multi-Seller Commerce)
**Target Stack:** Next.js 16.4 App Router, React 19.3, TypeScript Strict, Tailwind CSS v4, `next-intl` (`ar-EG` default RTL + `en` LTR), Cloudflare Images/R2, Neon Serverless Postgres (Lakebase Hybrid Search)

---

## 1. Executive Shift: Why v2.1 Replaces Boutique Layouts With True Marketplace Architecture

Early builds of clean handmade platforms routinely fail live QA by reading as a **single-brand boutique** instead of a **multi-seller marketplace** (Egypt's Etsy). This v2.1 blueprint preserves the bright, heritage-rooted **Sunlit Living Heritage** aesthetic while enforcing six structural marketplace mandates derived from live QA and Baymard 2026 e-commerce benchmarks:

1. **Products Above the Fold on Mobile (`390x844`):** Eliminate tall boutique heroes and stacked category banners that push the first product 2,000px down. On mobile, the compact header, scrollable department chips, tight hero banner, and top of a 2-column product grid MUST be visible on initial paint.
2. **Multi-Workshop Hero (Never One Single Artisan):** Replace single-shop hero imagery with a compact 3-craft bento collage representing multiple workshops, materials, and governorates simultaneously.
3. **True Marketplace Departments Over Boutique Collections:** Primary navigation exposes six craft departments plus **Workshops** and **Craft Atlas**. Curated occasions (*Bridal & Gifting / Gihaz*, *Custom Bespoke*) sit as secondary discovery hubs, not primary store departments.
4. **Seller-First Product Cards + Shop-by-Workshop Storefront Rails:** Elevate every workshop from passive text caption into a clickable storefront identity (`[Avatar] Workshop Name · Governorate`) and add dedicated multi-seller Workshop Storefront cards (3-thumbnail mini-catalog + piece count + `Visit Workshop` CTA).
5. **Honest Proof Only (Zero Fabricated Ratings or Sales):** Never seed fake star ratings or fake "142 sold" counters. When `reviewCount === 0`, display verifiable marketplace signals instead: `Verified Studio` badge, origin pill, and real fulfillment status (`Ready to Ship` vs. `Made to Order`).
6. **Browse-First Catalog (`/objects`) & Minimum Catalog Depth:** Move mobile catalog filters out of inline cards into a slide-up bottom sheet with removable active filter chips, and seed **48 distinct SKUs across 12 verified workshops** so homepage rails never repeat the same items.

---

## 2. Visual Identity & Anti-Slop Heritage Rules

### Core Material Palette (Rooted in Physical Egyptian Craft)
* **Sunlit Limestone Canvas (`#FBF8F3`) & Warm Sandstone (`#F3ECE1`):** Bright, inviting daylight base that lets turquoise Fayoum glazes, crimson Khayamiya thread, and hammered brass carry natural visual contrast.
* **Crisp Pure Plaster Cards (`#FFFFFF`) with `1px` Stone Borders (`#E2D7C7`):** Clean card separation using warm subtle shadows (`rgba(28, 22, 16, 0.05)`) rather than gray/blue SaaS drop shadows.
* **Egyptian Pigment System:** Fustat Terracotta (`#C2562D`) for primary commerce CTAs; Deep Nile Teal (`#1A3C4A`) for trust seals, secondary CTAs, and Atlas water; Fayoum Turquoise (`#1D8A99`), Hammered Brass (`#C7902E`), and Khayamiya Crimson (`#B33A2E`) for craft category anchors and live counters.
* **Restrained Historical Ornament:** Slim geometric *mashrabiya* frieze along the top utility border.
* **Soft Organic Marketplace Geometry:** Full pills (`9999px`) for buttons, search, category tags, and origin chips; `20px` radius on product/workshop cards (`16px` inner media); `24px` radius on the hero collage and Interactive Craft Atlas.
* **Android-Safe Tactility:** Pre-baked, seamlessly tiled `128x128px` monochrome WebP plaster grain at subtle `~2%` opacity (`pointer-events: none`). Zero runtime SVG `<feTurbulence>` filters.

---

## 3. Bilingual Typography & Tailwind CSS v4 RTL Contract
* **Fonts:** `IBM Plex Sans Arabic` (`400`, `500`, `600`, `700`), `El Messiri` (`500`, `600`, `700`), `IBM Plex Sans`, and `IBM Plex Serif` (roman only).
* **Price Alignment:** Always render EGP prices using `tabular-nums` with Western numerals (`0-9`) wrapped inside `<bdi>` tags.
* **Root Direction:** `dir="rtl"` / `lang="ar-EG"` on `/ar`; `dir="ltr"` / `lang="en"` on `/en`.
* **100% Logical CSS Utilities:** `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, `border-s`, `border-e`, `rounded-ss-*`, `rounded-se-*`, `rounded-es-*`, `rounded-ee-*`.

---

## 4. Mandatory Staging Catalog Seed Spec (48 SKUs Across 12 Workshops)
1. **الخزف والفخار / Pottery & Ceramics** (10 SKUs)
2. **المنسوجات والكليم / Textiles & Kilims** (10 SKUs)
3. **النحاس والمعادن / Brass & Copper** (8 SKUs)
4. **الجلود الطبيعية / Natural Leather** (8 SKUs)
5. **الزجاج والخشب / Handblown Glass & Wood Inlay** (6 SKUs)
6. **الحلي والتلي / Silver & Heritage Jewelry** (6 SKUs)

Price-band spread: `>=12` SKUs `< 500 EGP`, `>=18` SKUs `500–1,499 EGP`, `>=12` SKUs `1,500–3,000 EGP`, `>=6` bespoke SKUs `> 3,000 EGP`.

---

## 5. Mandatory Live QA Gates
1. `npm run typecheck && npm run test && npm run build`
2. `.agents/skills/impeccable/scripts/impeccable detect --json src/` (exit code `0`)
3. `scrollWidth === innerWidth` on `/ar` and `/en` at `390x844` and `1280x800`
4. First `[data-testid="product-card"]` has `getBoundingClientRect().top < 620` on `390x844` Home and `/objects`
5. Zero duplicate `productId` cards across homepage rails and zero star ratings rendered when `reviewCount === 0`
