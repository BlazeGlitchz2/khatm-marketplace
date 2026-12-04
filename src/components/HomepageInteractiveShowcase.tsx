"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  CRAFT_REGIONS,
  PRODUCTS,
  type CraftProduct,
} from "@/data/catalog";
import { CraftCard } from "@/components/CraftCard";
import { Bdi } from "@/components/Bdi";
import { MapPinIcon } from "@/components/Icons";

interface MediumTile {
  id: string;
  categorySlugs: string[];
  labelAr: string;
  labelEn: string;
  dotClass: string;
  activeClass: string;
}

const MEDIUM_TILES: MediumTile[] = [
  {
    id: "pottery",
    categorySlugs: ["ceramics-pottery"],
    labelAr: "الخزف والفخار",
    labelEn: "Pottery & Ceramics",
    dotClass: "bg-[var(--accent-teal)]",
    activeClass:
      "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-[#FFFFFF]",
  },
  {
    id: "textiles",
    categorySlugs: ["khayamiya-textiles", "kilim-rugs"],
    labelAr: "الخيامية والنسيج",
    labelEn: "Textiles & Weaving",
    dotClass: "bg-[var(--accent-crimson)]",
    activeClass:
      "border-[var(--accent-crimson)] bg-[var(--accent-crimson)] text-[#FFFFFF]",
  },
  {
    id: "metal-glass",
    categorySlugs: ["brass-copper", "handblown-glass"],
    labelAr: "النحاس والزجاج",
    labelEn: "Brass & Glass",
    dotClass: "bg-[var(--accent-brass)]",
    activeClass:
      "border-[var(--accent-brass)] bg-[var(--accent-brass)] text-[var(--ink-obsidian)]",
  },
  {
    id: "leather-tally",
    categorySlugs: ["leather-goods", "jewelry"],
    labelAr: "الجلود والتلي",
    labelEn: "Leather & Tally",
    dotClass: "bg-[var(--accent-nile)]",
    activeClass:
      "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[#FFFFFF]",
  },
];

const CATALOG_REGIONS = CRAFT_REGIONS.map((region) => ({
  ...region,
  count: PRODUCTS.filter((p) => p.regionId === region.id).length,
})).filter((region) => region.count > 0);

function pinPosition(region: { mapX: number; mapY: number }) {
  return {
    x: 18 + ((region.mapX - 130) / 95) * 64,
    y: 10 + ((region.mapY - 100) / 280) * 80,
  };
}

const NILE_POINTS = [...CRAFT_REGIONS]
  .sort((a, b) => b.mapY - a.mapY)
  .map((region) => {
    const point = pinPosition(region);
    return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
  })
  .join(" ");

export function HomepageInteractiveShowcase({
  locale,
  title,
  note,
}: {
  locale: "ar" | "en";
  title: string;
  note: string;
}) {
  const isAr = locale === "ar";
  const [activeMediumId, setActiveMediumId] = useState<string | null>(null);
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const [fulfillmentFilter, setFulfillmentFilter] = useState<
    "all" | "ready" | "bespoke"
  >("all");
  const [sortBy, setSortBy] = useState<
    "curated" | "price_asc" | "price_desc"
  >("curated");

  const visibleProducts: CraftProduct[] = useMemo(() => {
    let list = PRODUCTS;

    if (activeMediumId) {
      const tile = MEDIUM_TILES.find((t) => t.id === activeMediumId);
      if (tile) {
        list = list.filter((p) => tile.categorySlugs.includes(p.categorySlug));
      }
    }

    if (activeRegionId) {
      list = list.filter((p) => p.regionId === activeRegionId);
    }

    if (fulfillmentFilter === "ready") {
      list = list.filter((p) => !p.isBespoke);
    } else if (fulfillmentFilter === "bespoke") {
      list = list.filter((p) => p.isBespoke);
    }

    if (sortBy === "price_asc") {
      list = [...list].sort(
        (a, b) => a.pricing.frontPriceEgp - b.pricing.frontPriceEgp,
      );
    } else if (sortBy === "price_desc") {
      list = [...list].sort(
        (a, b) => b.pricing.frontPriceEgp - a.pricing.frontPriceEgp,
      );
    }

    return list;
  }, [activeMediumId, activeRegionId, fulfillmentFilter, sortBy]);

  const featuredProducts = visibleProducts.slice(0, 4);
  const totalPieces = CATALOG_REGIONS.reduce(
    (sum, region) => sum + region.count,
    0,
  );

  const resetFilters = () => {
    setActiveMediumId(null);
    setActiveRegionId(null);
    setFulfillmentFilter("all");
    setSortBy("curated");
  };

  return (
    <>
      {/* Band 2: Four-Pill Colour-Coded Craft Medium Strip */}
      <section className="border-b border-[var(--border-stone)] bg-[var(--bg-sand)]/70 py-7">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[var(--ink-obsidian)]">
              {isAr ? "تصفح حسب الخامة والمدرسة الحرفية" : "Shop by Craft Medium"}
            </h2>
            {activeMediumId ? (
              <button
                type="button"
                onClick={() => setActiveMediumId(null)}
                className="text-xs font-semibold text-[var(--accent-fustat-hover)] underline underline-offset-4"
              >
                {isAr ? "عرض كل الخامات" : "Show All Mediums"}
              </button>
            ) : null}
          </div>

          <div
            className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-4"
            role="group"
            aria-label={isAr ? "تصفية بالخامة" : "Filter by craft medium"}
          >
            {MEDIUM_TILES.map((tile) => {
              const active = activeMediumId === tile.id;
              const count = PRODUCTS.filter((p) =>
                tile.categorySlugs.includes(p.categorySlug),
              ).length;
              return (
                <button
                  key={tile.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setActiveMediumId((prev) =>
                      prev === tile.id ? null : tile.id,
                    )
                  }
                  className={`flex min-h-[48px] items-center gap-2.5 rounded-full border px-4 text-start text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                    active
                      ? tile.activeClass
                      : "border-[var(--border-control)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      active ? "bg-current" : tile.dotClass
                    }`}
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {isAr ? tile.labelAr : tile.labelEn}
                  </span>
                  <span
                    className={`price-tabular ms-auto text-xs font-medium ${
                      active ? "opacity-80" : "text-[var(--ink-basalt)]"
                    }`}
                  >
                    <Bdi>{count}</Bdi>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 3: Four-Card Featured Grid beside Docked Nile Craft Atlas */}
      <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-stone)] pb-5 lg:flex-row lg:items-end">
          <div>
            <h2
              className="text-2xl font-bold text-[var(--ink-obsidian)] sm:text-3xl"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {title}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-[var(--ink-basalt)]">
              {note}
            </p>
          </div>

          {/* Live Fulfillment Filter & Sort Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", ar: "الكل", en: "All" },
                { key: "ready", ar: "جاهز للشحن", en: "Ready to Ship" },
                { key: "bespoke", ar: "تفصيل (مادة 41)", en: "Custom (Art. 41)" },
              ] as const
            ).map((tab) => {
              const selected = fulfillmentFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFulfillmentFilter(tab.key)}
                  className={`min-h-[44px] rounded-full border px-3.5 text-xs font-semibold transition-colors duration-150 ${
                    selected
                      ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[var(--bg-plaster)]"
                      : "border-[var(--border-control)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                  }`}
                >
                  {isAr ? tab.ar : tab.en}
                </button>
              );
            })}

            <label htmlFor="home-sort" className="sr-only">
              {isAr ? "الترتيب" : "Sort"}
            </label>
            <select
              id="home-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "curated" | "price_asc" | "price_desc",
                )
              }
              className="min-h-[44px] rounded-full border border-[var(--border-control)] bg-[var(--bg-plaster)] px-3.5 text-xs font-semibold text-[var(--ink-obsidian)]"
            >
              <option value="curated">
                {isAr ? "الاختيار التحريري" : "Curated Order"}
              </option>
              <option value="price_asc">
                {isAr ? "السعر: من الأقل" : "Price: Low to High"}
              </option>
              <option value="price_desc">
                {isAr ? "السعر: من الأعلى" : "Price: High to Low"}
              </option>
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8 xl:col-span-9">
            <p
              aria-live="polite"
              className="text-xs font-semibold text-[var(--ink-basalt)]"
            >
              {isAr ? (
                <>
                  عرض <Bdi>{featuredProducts.length}</Bdi> من أصل{" "}
                  <Bdi>{visibleProducts.length}</Bdi> قطع
                </>
              ) : (
                <>
                  Showing <Bdi>{featuredProducts.length}</Bdi> of{" "}
                  <Bdi>{visibleProducts.length}</Bdi>{" "}
                  {visibleProducts.length === 1 ? "piece" : "pieces"}
                </>
              )}
            </p>

            {featuredProducts.length === 0 ? (
              <div className="mt-3 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-8 text-center">
                <p className="text-base font-semibold text-[var(--ink-obsidian)]">
                  {isAr
                    ? "لا توجد قطع مطابقة لهذا التحديد حالياً."
                    : "No pieces match that filter combination right now."}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="khatm-btn-primary mt-4 min-h-[44px] px-5 text-sm font-semibold"
                >
                  {isAr ? "عرض كل القطع" : "Show All Objects"}
                </button>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {featuredProducts.map((product) => (
                  <CraftCard
                    key={product.id}
                    product={product}
                    locale={locale}
                  />
                ))}
              </div>
            )}

            <div className="mt-7 flex justify-center">
              <Link
                href="/objects"
                className="khatm-btn-secondary inline-flex min-h-[48px] items-center px-7 text-sm font-semibold"
              >
                {isAr
                  ? "افتح الكتالوج الكامل بالفلاتر"
                  : "Open Full Catalog & Filters"}
              </Link>
            </div>
          </div>

          {/* Docked Interactive Nile Craft Atlas */}
          <aside className="rounded-[24px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-[var(--shadow-card)] sm:p-5 lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3">
            <h3
              className="text-lg font-bold text-[var(--ink-obsidian)]"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {isAr ? "أطلس النيل الحرفي" : "The Nile Craft Atlas"}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-basalt)]">
              {isAr
                ? "اختر مركزاً حرفياً على امتداد النيل لتصفية المعروض."
                : "Pick a craft region along the Nile to narrow the selection."}
            </p>

            <div
              className="relative mt-4 hidden h-52 overflow-hidden rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-sand)] sm:block"
              aria-hidden="true"
            >
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <polyline
                  points={NILE_POINTS}
                  fill="none"
                  stroke="var(--accent-teal)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  opacity="0.45"
                />
              </svg>
              {CATALOG_REGIONS.map((region) => {
                const point = pinPosition(region);
                const selected = activeRegionId === region.id;
                return (
                  <span
                    key={region.id}
                    className="absolute h-0 w-0"
                    style={{
                      insetInlineStart: `${point.x}%`,
                      top: `${point.y}%`,
                    }}
                  >
                    <span
                      className={`-ms-[5px] -mt-[5px] block h-2.5 w-2.5 rounded-full border border-[#FFFFFF] ${
                        selected
                          ? "bg-[var(--accent-fustat)] shadow-[0_0_0_4px_rgba(194,86,45,0.28)]"
                          : "bg-[var(--accent-nile)]"
                      }`}
                    />
                  </span>
                );
              })}
              <span className="absolute bottom-2 start-2 rounded-full bg-[#FFFFFF]/90 px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-basalt)]">
                {isAr ? "رسم تخطيطي من أسوان إلى القاهرة" : "Schematic: Aswan to Cairo"}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-1.5">
              <button
                type="button"
                aria-pressed={activeRegionId === null}
                onClick={() => setActiveRegionId(null)}
                className={`flex min-h-[44px] w-full items-center gap-2 rounded-xl border px-3 text-start text-sm font-semibold transition-colors duration-150 ${
                  activeRegionId === null
                    ? "border-[var(--accent-nile)] bg-[var(--bg-sand)] text-[var(--ink-obsidian)]"
                    : "border-[var(--border-stone)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                }`}
              >
                <MapPinIcon size={14} className="shrink-0 text-[var(--accent-nile)]" />
                <span>{isAr ? "كل القطع" : "All Pieces"}</span>
                <span className="price-tabular ms-auto text-xs font-medium text-[var(--ink-basalt)]">
                  <Bdi>{totalPieces}</Bdi>
                </span>
              </button>

              {CATALOG_REGIONS.map((region) => {
                const selected = activeRegionId === region.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setActiveRegionId((prev) =>
                        prev === region.id ? null : region.id,
                      )
                    }
                    className={`flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-start transition-colors duration-150 ${
                      selected
                        ? "border-[var(--accent-nile)] bg-[var(--bg-sand)]"
                        : "border-[var(--border-stone)] bg-[var(--bg-plaster)] hover:bg-[var(--bg-sand)]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-teal)]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-[var(--ink-obsidian)]">
                        {isAr ? region.nameAr : region.nameEn}
                      </span>
                      <span className="block truncate text-xs text-[var(--ink-basalt)]">
                        {isAr ? region.schoolAr : region.schoolEn}
                      </span>
                    </span>
                    <span className="price-tabular text-xs font-medium text-[var(--ink-basalt)]">
                      <Bdi>{region.count}</Bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
