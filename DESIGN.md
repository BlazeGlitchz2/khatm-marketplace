# DESIGN.md — KHATM (خَتم) Sunlit Living Heritage Marketplace (v2.1)

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## Core Identity
A bright, browse-first, multi-seller Egyptian handmade marketplace rooted in regional Egyptian craft pigments and architectural heritage: NEVER a single-brand boutique, NEVER dark cyberpunk neon, NEVER gloomy sepia, and NEVER generic purple SaaS slop.

## Canonical Visual Reference
`docs/assets/UI-concept-marketplace-v2.1.png`

## Strict Token Allowlist (Tailwind CSS v4)
- Canvas: `--color-limestone` (`#FBF8F3`) + pre-baked 128x128 WebP plaster grain at subtle 2% visual weight (NO live SVG `feTurbulence`)
- Cards & Inputs: `--color-plaster` (`#FFFFFF`) with `1px solid #E2D7C7` (`--color-border-stone`)
- Utility & Secondary Pills: `--color-sand` (`#F3ECE1`)
- Linen Surfaces & Hover: `--color-linen` (`#EBE2D4`)
- Control Input Borders: `--color-border-control` (`#8A8276` passing WCAG 1.4.11 3:1 non-text contrast)
- Inks: `--color-ink-obsidian` (`#181614`, 17.03:1 on limestone), `--color-ink-basalt` (`#544D45`, 7.85:1 on limestone)
- Primary CTA: `--color-terracotta` (`#C2562D`, hover `#A34320`)
- Verified Trust & Secondary CTA: `--color-nile` (`#1A3C4A`, hover `#122C37`)
- Craft Accents: Fayoum Teal (`#156D79`, bright `#1D8A99`), Brass Ochre (`#C7902E`, paired strictly with `#181614` ink), Khayamiya Crimson (`#B33A2E`), Olive Status (`#2E5A3C`)

## Geometry & Typography
- Radii: Pills `9999px`, Product & Workshop Cards `20px` (`16px` inner photo), Hero Collage & Craft Atlas `24px`.
- Fonts: `IBM Plex Sans Arabic` (400/500/600/700, `tabular-nums` Western digits for EGP) + `El Messiri` (500/600/700) for Arabic display; `IBM Plex Sans` + `IBM Plex Serif` (roman only) for English.
- RTL: `<html dir="rtl" lang="ar-EG">` on `/ar`; 100% Tailwind v4 logical classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `rounded-ss-`, `rounded-se-`, `rounded-s-`, `rounded-e-`); wrap inline Latin/SKUs/EGP/`+20` phones in `<bdi>`.

## Non-Negotiable Marketplace Laws
1. **Above-the-Fold Products:** Mobile (`390x844`) compact header + scrollable department chip bar + compact banner (`<=168px`) so the 2-column product grid starts visible above the fold (`top < 620px`). Desktop hero (`<=320px`) uses a multi-craft 3-photo bento collage.
2. **True Department Navigation:** 3-tier desktop header exposing 6 craft departments + Workshops + Craft Atlas with highlighted active scope. Mobile catalog (`/objects`) uses a slide-up bottom-sheet filter drawer with removable active chips, never a giant inline filter card.
3. **Seller-First Cards & Zero Fake Proof:** Every product card has ONE top-end wishlist heart (no duplicate bottom heart), a clickable `[Avatar] Workshop Name` link, dynamic Egyptian origin pill, and NEVER fakes star ratings or sold counts when `reviewCount === 0` (show `Ready to Ship` / `Made to Order` instead).
4. **Multi-Seller Discovery:** Homepage includes deduplicated rails (`New Arrivals`, `Shop by Verified Workshop` 3-thumbnail storefront cards beside the Interactive Nile Craft Atlas, `Gifts Under 500 EGP`, `Ready to Ship`) backed by `>=48` seeded SKUs across `>=12` workshops.

## Banned Patterns
- NO `Inter`, `Roboto`, `Space Grotesk`, or `Geist`.
- NO dark neon, purple gradients, emoji UI icons, left-border card stripes, duplicate hearts, `hover:scale-105`, `transition: all`, or fake ratings/sales.
- NO em dashes (`—`) in user-facing copy.
