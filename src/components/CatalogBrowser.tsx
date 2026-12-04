"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  CRAFT_REGIONS,
  DEPARTMENTS,
  normalizeDepartmentSlug,
  searchCatalog,
  type CraftProduct,
} from "@/data/catalog";
import { CraftCard } from "@/components/CraftCard";
import { Bdi } from "@/components/Bdi";
import { CloseIcon, SearchIcon } from "@/components/Icons";

type SortOption = "newest" | "curated" | "price_asc" | "price_desc";
type PriceBand = "all" | "under500" | "mid" | "high" | "over3000";

function matchesPriceBand(product: CraftProduct, band: PriceBand): boolean {
  const price = product.pricing.frontPriceEgp;
  if (band === "under500") return price < 500;
  if (band === "mid") return price >= 500 && price <= 1499;
  if (band === "high") return price >= 1500 && price <= 3000;
  if (band === "over3000") return price > 3000;
  return true;
}

const PRICE_BAND_LABELS: { key: PriceBand; ar: string; en: string }[] = [
  { key: "all", ar: "كل الأسعار", en: "Any Price" },
  { key: "under500", ar: "أقل من 500 ج.م", en: "Under 500 EGP" },
  { key: "mid", ar: "500 إلى 1,499 ج.م", en: "500 to 1,499 EGP" },
  { key: "high", ar: "1,500 إلى 3,000 ج.م", en: "1,500 to 3,000 EGP" },
  { key: "over3000", ar: "أعلى من 3,000 ج.م", en: "Above 3,000 EGP" },
];

function parseInitialRegions(raw: string): string[] {
  if (!raw || raw === "all") return [];
  const validIds = new Set(CRAFT_REGIONS.map((r) => r.id));
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => validIds.has(s));
}

export function CatalogBrowser({
  products,
  locale,
  initialCategory = "all",
  initialRegion = "all",
  initialMode = "all",
  initialQuery = "",
  initialGihazOnly = false,
  initialSort = "newest",
  initialPriceBand = "all",
}: {
  products: CraftProduct[];
  locale: "ar" | "en";
  initialCategory?: string;
  initialRegion?: string;
  initialMode?: "all" | "ready" | "bespoke";
  initialQuery?: string;
  initialGihazOnly?: boolean;
  initialSort?: SortOption;
  initialPriceBand?: PriceBand;
}) {
  const isAr = locale === "ar";
  const normalizedInitialCategory = normalizeDepartmentSlug(initialCategory);
  const validDept = DEPARTMENTS.some((d) => d.slug === normalizedInitialCategory)
    ? normalizedInitialCategory
    : "all";

  const [category, setCategory] = useState(validDept);
  const [selectedRegions, setSelectedRegions] = useState<string[]>(() =>
    parseInitialRegions(initialRegion),
  );
  const [priceBand, setPriceBand] = useState<PriceBand>(initialPriceBand);
  const [mode, setMode] = useState<"all" | "ready" | "bespoke">(initialMode);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [gihazOnly, setGihazOnly] = useState(initialGihazOnly);
  const [sheetOpen, setSheetOpen] = useState(false);

  const sheetRef = useRef<HTMLDivElement>(null);
  const closeSheetBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const nextCat = normalizeDepartmentSlug(initialCategory);
    setCategory(
      DEPARTMENTS.some((d) => d.slug === nextCat) ? nextCat : "all",
    );
    setSelectedRegions(parseInitialRegions(initialRegion));
    setPriceBand(initialPriceBand);
    setMode(initialMode);
    setSearchQuery(initialQuery);
    setGihazOnly(initialGihazOnly);
    setSortBy(initialSort);
  }, [
    initialCategory,
    initialRegion,
    initialPriceBand,
    initialMode,
    initialQuery,
    initialGihazOnly,
    initialSort,
  ]);

  useEffect(() => {
    if (!sheetOpen) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const body = document.body;
    const root = document.documentElement;
    const prevBody = body.style.overflow;
    const prevRoot = root.style.overflow;
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      closeSheetBtnRef.current?.focus();
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSheetOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const container = sheetRef.current;
      if (!container) return;
      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (!container.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = prevBody;
      root.style.overflow = prevRoot;
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [sheetOpen]);

  const filtered = useMemo(() => {
    const queryMatches = searchQuery.trim()
      ? searchCatalog(searchQuery, category)
      : products.filter((p) => category === "all" || p.categorySlug === category);

    let list = queryMatches.filter((p) => {
      if (
        selectedRegions.length > 0 &&
        !selectedRegions.includes(p.regionId)
      ) {
        return false;
      }
      if (!matchesPriceBand(p, priceBand)) return false;
      if (mode === "ready" && p.isBespoke) return false;
      if (mode === "bespoke" && !p.isBespoke) return false;
      if (gihazOnly && !p.gihazReady) return false;
      return true;
    });

    if (sortBy === "newest") {
      list = [...list].sort((a, b) => b.createdOrder - a.createdOrder);
    } else if (sortBy === "price_asc") {
      list = [...list].sort(
        (a, b) => a.pricing.frontPriceEgp - b.pricing.frontPriceEgp,
      );
    } else if (sortBy === "price_desc") {
      list = [...list].sort(
        (a, b) => b.pricing.frontPriceEgp - a.pricing.frontPriceEgp,
      );
    }

    return list;
  }, [
    products,
    category,
    selectedRegions,
    priceBand,
    mode,
    searchQuery,
    sortBy,
    gihazOnly,
  ]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const setParam = (key: string, value: string) => {
      if (value && value !== "all") params.set(key, value);
      else params.delete(key);
    };
    setParam("category", category);
    setParam("region", selectedRegions.join(","));
    setParam("mode", mode);
    setParam("q", searchQuery.trim());
    setParam("sort", sortBy === "newest" ? "" : sortBy);

    params.delete("maxPrice");
    if (priceBand === "under500") {
      params.set("maxPrice", "500");
      params.delete("priceBand");
    } else if (priceBand !== "all") {
      params.set("priceBand", priceBand);
    } else {
      params.delete("priceBand");
    }

    if (gihazOnly) params.set("gift", "1");
    else params.delete("gift");

    const queryString = params.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${queryString ? `?${queryString}` : ""}`,
    );
  }, [category, selectedRegions, priceBand, mode, searchQuery, sortBy, gihazOnly]);

  const toggleRegion = (regionId: string) => {
    setSelectedRegions((prev) =>
      prev.includes(regionId)
        ? prev.filter((id) => id !== regionId)
        : [...prev, regionId],
    );
  };

  const resetAll = () => {
    setCategory("all");
    setSelectedRegions([]);
    setPriceBand("all");
    setMode("all");
    setSearchQuery("");
    setGihazOnly(false);
    setSortBy("newest");
  };

  const activeFilterCount =
    (category !== "all" ? 1 : 0) +
    selectedRegions.length +
    (priceBand !== "all" ? 1 : 0) +
    (mode !== "all" ? 1 : 0) +
    (gihazOnly ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const activeCategoryObj = DEPARTMENTS.find((d) => d.slug === category);
  const activePriceObj = PRICE_BAND_LABELS.find((b) => b.key === priceBand);

  const renderFacetControls = (idPrefix: string) => (
    <div className="space-y-5">
      {/* Search inside Catalog */}
      <div className="relative">
        <label htmlFor={`${idPrefix}-search`} className="sr-only">
          {isAr ? "ابحث في المقتنيات" : "Search the collection"}
        </label>
        <SearchIcon
          size={16}
          className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-basalt)]"
        />
        <input
          id={`${idPrefix}-search`}
          type="search"
          enterKeyHint="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            isAr ? "ابحث بالاسم أو الورشة..." : "Search title, workshop, SKU..."
          }
          className="min-h-[44px] w-full rounded-full border border-[var(--border-control)] bg-[var(--bg-limestone)] ps-10 pe-10 text-base text-[var(--ink-obsidian)] placeholder:text-[var(--ink-basalt)] focus:border-[var(--accent-nile)] focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:appearance-none"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label={isAr ? "مسح البحث" : "Clear search"}
            className="absolute end-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-basalt)] hover:bg-[var(--bg-sand)]"
          >
            <CloseIcon size={14} />
          </button>
        ) : null}
      </div>

      {/* Departments with Live Counts */}
      <div>
        <h3 className="text-xs font-bold text-[var(--ink-obsidian)]">
          {isAr ? "الأقسام الحرفية" : "Craft Departments"}
        </h3>
        <div className="mt-2 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
            className={`flex min-h-[40px] items-center justify-between rounded-xl px-3 text-start text-xs font-semibold transition-colors duration-150 ${
              category === "all"
                ? "bg-[var(--accent-nile)] text-[#FFFFFF]"
                : "text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
            }`}
          >
            <span>{isAr ? "كل الأقسام" : "All Departments"}</span>
            <span className="price-tabular opacity-80">
              <Bdi>{products.length}</Bdi>
            </span>
          </button>
          {DEPARTMENTS.map((dept) => {
            const active = category === dept.slug;
            const count = products.filter(
              (p) => p.categorySlug === dept.slug,
            ).length;
            return (
              <button
                key={dept.slug}
                type="button"
                onClick={() => setCategory(dept.slug)}
                aria-pressed={active}
                className={`flex min-h-[40px] items-center justify-between gap-2 rounded-xl px-3 text-start text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? "bg-[var(--accent-nile)] text-[#FFFFFF]"
                    : "text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                }`}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{
                      backgroundColor: active ? "#FFFFFF" : dept.dotHex,
                    }}
                  />
                  <span className="truncate">
                    {isAr ? dept.labelAr : dept.labelEn}
                  </span>
                </span>
                <span className="price-tabular shrink-0 opacity-80">
                  <Bdi>{count}</Bdi>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Select OR Craft Regions with Live Counts */}
      <div>
        <h3 className="text-xs font-bold text-[var(--ink-obsidian)]">
          {isAr ? "المراكز الحرفية (تحديد متعدد)" : "Craft Hubs (Multi-Select)"}
        </h3>
        <div className="mt-2 flex flex-col gap-1">
          {CRAFT_REGIONS.map((r) => {
            const checked = selectedRegions.includes(r.id);
            const count = products.filter((p) => p.regionId === r.id).length;
            return (
              <label
                key={r.id}
                className="flex min-h-[40px] items-center justify-between gap-2 rounded-xl px-2.5 text-xs font-medium text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRegion(r.id)}
                    className="h-4 w-4 shrink-0 accent-[var(--accent-nile)]"
                  />
                  <span className="truncate">
                    {isAr ? r.nameAr : r.nameEn}
                  </span>
                </span>
                <span className="price-tabular shrink-0 text-[var(--ink-basalt)]">
                  <Bdi>{count}</Bdi>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Bands with Live Counts */}
      <div>
        <h3 className="text-xs font-bold text-[var(--ink-obsidian)]">
          {isAr ? "نطاق السعر الشامل" : "Price Band (EGP)"}
        </h3>
        <div className="mt-2 flex flex-col gap-1">
          {PRICE_BAND_LABELS.map((band) => {
            const active = priceBand === band.key;
            const count = products.filter((p) =>
              matchesPriceBand(p, band.key),
            ).length;
            return (
              <button
                key={band.key}
                type="button"
                aria-pressed={active}
                onClick={() => setPriceBand(band.key)}
                className={`flex min-h-[40px] items-center justify-between rounded-xl px-3 text-start text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? "bg-[var(--bg-sand)] text-[var(--accent-nile)] ring-1 ring-[var(--accent-nile)]"
                    : "text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                }`}
              >
                <span>{isAr ? band.ar : band.en}</span>
                <span className="price-tabular text-[var(--ink-basalt)]">
                  <Bdi>{count}</Bdi>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fulfillment Status & Gihaz Toggle */}
      <div>
        <h3 className="text-xs font-bold text-[var(--ink-obsidian)]">
          {isAr ? "الجاهزية والضمان (181)" : "Fulfillment & Law 181"}
        </h3>
        <div className="mt-2 flex flex-col gap-1.5">
          {[
            { key: "all" as const, ar: "الكل", en: "All Pieces" },
            {
              key: "ready" as const,
              ar: "جاهز للشحن (14 يوم استرجاع)",
              en: "Ready to Ship (14d Return)",
            },
            {
              key: "bespoke" as const,
              ar: "تفصيل بالطلب (مادة 41)",
              en: "Bespoke (Art. 41)",
            },
          ].map((opt) => {
            const active = mode === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(opt.key)}
                className={`min-h-[40px] rounded-xl px-3 text-start text-xs font-semibold transition-colors duration-150 ${
                  active
                    ? "bg-[var(--bg-sand)] text-[var(--accent-nile)] ring-1 ring-[var(--accent-nile)]"
                    : "text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            );
          })}

          <label className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-limestone)] px-3 text-xs font-semibold text-[var(--ink-obsidian)]">
            <input
              type="checkbox"
              checked={gihazOnly}
              onChange={(e) => setGihazOnly(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-fustat)]"
            />
            <span>{isAr ? "مناسب للجهاز والهدايا" : "Gihaz & Gift Ready"}</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Mobile Sticky Quick-Filter Bar (replaces giant inline filter card) */}
      <div className="sticky top-[96px] z-20 -mx-3 border-b border-[var(--border-stone)] bg-[var(--bg-limestone)]/95 px-3 py-2 backdrop-blur-sm lg:hidden">
        <div className="no-scrollbar flex snap-x snap-mandatory items-center gap-2 overflow-x-auto [&>*]:snap-start">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-expanded={sheetOpen}
            aria-controls="mobile-filter-sheet"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[var(--accent-nile)] bg-[var(--accent-nile)] px-3.5 text-xs font-semibold text-[#FFFFFF]"
          >
            <span>{isAr ? "الفلاتر" : "Filters"}</span>
            {activeFilterCount > 0 ? (
              <span className="price-tabular rounded-full bg-[#FFFFFF]/20 px-1.5 py-0.5 text-[11px] font-bold">
                <Bdi>{activeFilterCount}</Bdi>
              </span>
            ) : null}
          </button>

          <select
            aria-label={isAr ? "ترتيب النتائج" : "Sort results"}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 shrink-0 rounded-full border border-[var(--border-control)] bg-[var(--bg-plaster)] px-3 py-0 text-base font-semibold leading-normal text-[var(--ink-obsidian)] sm:text-xs"
          >
            <option value="newest">{isAr ? "الأحدث" : "Newest"}</option>
            <option value="price_asc">{isAr ? "الأقل سعراً" : "Price: Low"}</option>
            <option value="price_desc">{isAr ? "الأعلى سعراً" : "Price: High"}</option>
            <option value="curated">{isAr ? "المختارة" : "Curated"}</option>
          </select>

          <button
            type="button"
            aria-pressed={priceBand === "under500"}
            onClick={() =>
              setPriceBand((prev) => (prev === "under500" ? "all" : "under500"))
            }
            className={`inline-flex h-10 shrink-0 items-center rounded-full border px-3 text-xs font-semibold ${
              priceBand === "under500"
                ? "border-[var(--accent-nile)] bg-[var(--bg-sand)] text-[var(--accent-nile)]"
                : "border-[var(--border-control)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)]"
            }`}
          >
            {isAr ? "أقل من 500 ج.م" : "Under 500 EGP"}
          </button>

          <button
            type="button"
            aria-pressed={mode === "ready"}
            onClick={() =>
              setMode((prev) => (prev === "ready" ? "all" : "ready"))
            }
            className={`inline-flex h-10 shrink-0 items-center rounded-full border px-3 text-xs font-semibold ${
              mode === "ready"
                ? "border-[var(--accent-nile)] bg-[var(--bg-sand)] text-[var(--accent-nile)]"
                : "border-[var(--border-control)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)]"
            }`}
          >
            {isAr ? "جاهز للشحن" : "Ready to Ship"}
          </button>

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex h-10 shrink-0 items-center rounded-full border border-[var(--border-control)] bg-[var(--bg-plaster)] px-3 text-xs font-semibold text-[var(--ink-obsidian)]"
          >
            {isAr ? "المحافظة" : "Region"}
          </button>
        </div>
      </div>

      {/* Main Layout: 260px Desktop Sidebar + Product Grid */}
      <div className="mt-3 grid grid-cols-1 gap-6 lg:mt-4 lg:grid-cols-12 lg:items-start">
        <aside
          aria-label={isAr ? "تصفية المقتنيات" : "Catalog Filters"}
          className="hidden rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] lg:sticky lg:top-28 lg:col-span-3 lg:block"
        >
          <div className="mb-4 flex items-center justify-between border-b border-[var(--border-stone)] pb-3">
            <h2 className="text-sm font-bold text-[var(--ink-obsidian)]">
              {isAr ? "تصفية النتائج" : "Refine Results"}
            </h2>
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={resetAll}
                className="text-xs font-semibold text-[var(--accent-fustat-hover)] underline underline-offset-4"
              >
                {isAr ? "مسح الكل" : "Clear All"}
              </button>
            ) : null}
          </div>
          {renderFacetControls("desktop")}
        </aside>

        <div className="lg:col-span-9">
          {/* Removable Applied Filter Chips + Live Count + Desktop Sort */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <p
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="text-xs font-bold text-[var(--ink-obsidian)] sm:text-sm"
              >
                {isAr
                  ? `${filtered.length} قطعة متاحة`
                  : `${filtered.length} pieces shown`}
              </p>

              {category !== "all" && activeCategoryObj ? (
                <button
                  type="button"
                  onClick={() => setCategory("all")}
                  aria-label={
                    isAr
                      ? `إزالة فلتر ${activeCategoryObj.labelAr}`
                      : `Remove ${activeCategoryObj.labelEn} filter`
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-control)] bg-[var(--bg-sand)] px-3 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-linen)]"
                >
                  <span>
                    {isAr ? activeCategoryObj.labelAr : activeCategoryObj.labelEn}
                  </span>
                  <span aria-hidden="true">×</span>
                </button>
              ) : null}

              {selectedRegions.map((regId) => {
                const reg = CRAFT_REGIONS.find((r) => r.id === regId);
                if (!reg) return null;
                return (
                  <button
                    key={regId}
                    type="button"
                    onClick={() => toggleRegion(regId)}
                    aria-label={
                      isAr
                        ? `إزالة فلتر ${reg.nameAr}`
                        : `Remove ${reg.nameEn} filter`
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-control)] bg-[var(--bg-sand)] px-3 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-linen)]"
                  >
                    <span>{isAr ? reg.nameAr : reg.nameEn}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                );
              })}

              {priceBand !== "all" && activePriceObj ? (
                <button
                  type="button"
                  onClick={() => setPriceBand("all")}
                  aria-label={
                    isAr
                      ? `إزالة فلتر ${activePriceObj.ar}`
                      : `Remove ${activePriceObj.en} filter`
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-control)] bg-[var(--bg-sand)] px-3 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-linen)]"
                >
                  <span>{isAr ? activePriceObj.ar : activePriceObj.en}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ) : null}

              {mode !== "all" ? (
                <button
                  type="button"
                  onClick={() => setMode("all")}
                  aria-label={
                    isAr ? "إزالة فلتر نوع التجهيز" : "Remove fulfillment filter"
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-control)] bg-[var(--bg-sand)] px-3 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-linen)]"
                >
                  <span>
                    {mode === "bespoke"
                      ? isAr
                        ? "تفصيل"
                        : "Bespoke"
                      : isAr
                        ? "جاهز للشحن"
                        : "Ready to Ship"}
                  </span>
                  <span aria-hidden="true">×</span>
                </button>
              ) : null}

              {gihazOnly ? (
                <button
                  type="button"
                  onClick={() => setGihazOnly(false)}
                  aria-label={
                    isAr ? "إزالة فلتر الجهاز والهدايا" : "Remove Gihaz and gift filter"
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-control)] bg-[var(--bg-sand)] px-3 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-linen)]"
                >
                  <span>{isAr ? "الجهاز والهدايا" : "Gihaz & Gifts"}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ) : null}

              {searchQuery.trim() ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={
                    isAr ? "إزالة فلتر البحث" : "Remove search filter"
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[var(--border-control)] bg-[var(--bg-sand)] px-3 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-linen)]"
                >
                  <span>&quot;{searchQuery.trim()}&quot;</span>
                  <span aria-hidden="true">×</span>
                </button>
              ) : null}

              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={resetAll}
                  className="ms-1 text-xs font-semibold text-[var(--accent-fustat-hover)] underline underline-offset-4"
                >
                  {isAr ? "مسح الكل" : "Clear All"}
                </button>
              ) : null}
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <label
                htmlFor="desktop-catalog-sort"
                className="text-xs font-semibold text-[var(--ink-basalt)]"
              >
                {isAr ? "الترتيب:" : "Sort:"}
              </label>
              <select
                id="desktop-catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[40px] rounded-full border border-[var(--border-control)] bg-[var(--bg-plaster)] px-3.5 text-xs font-semibold text-[var(--ink-obsidian)]"
              >
                <option value="newest">
                  {isAr ? "وصل حديثاً" : "Newest Arrivals"}
                </option>
                <option value="price_asc">
                  {isAr ? "السعر: من الأقل" : "Price: Low to High"}
                </option>
                <option value="price_desc">
                  {isAr ? "السعر: من الأعلى" : "Price: High to Low"}
                </option>
                <option value="curated">
                  {isAr ? "الترتيب المختار" : "Curated Order"}
                </option>
              </select>
            </div>
          </div>

          {/* 2-Col Mobile / 3-Col Desktop Product Grid */}
          {filtered.length === 0 ? (
            <div className="mt-4 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] px-6 py-12 text-center shadow-[var(--shadow-card)]">
              <h2 className="text-lg font-bold text-[var(--ink-obsidian)]">
                {isAr
                  ? "لا توجد قطع مطابقة لهذا التحديد"
                  : "No handmade pieces match this selection"}
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-basalt)]">
                {isAr
                  ? "جرّب توسيع الفلاتر أو طلب تفصيل قطعة خاصة مباشرة من ورشنا."
                  : "Clear active filters to browse all pieces, or view custom workshop commissions."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetAll}
                  className="khatm-btn-primary min-h-[48px] px-6 text-sm font-semibold"
                >
                  {isAr ? "إعادة ضبط الفلاتر" : "Reset All Filters"}
                </button>
                <Link
                  href="/commissions"
                  className="khatm-btn-secondary inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
                >
                  {isAr ? "اطلب تفصيل خاص" : "Request Custom Commission"}
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {filtered.map((product) => (
                <CraftCard key={product.id} product={product} locale={locale} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Up Bottom Sheet Filter Drawer */}
      {sheetOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-filter-sheet-title"
          id="mobile-filter-sheet"
          className="fixed inset-0 z-50 flex items-end bg-[#181614]/50 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheetOpen(false);
          }}
        >
          <div
            ref={sheetRef}
            className="flex max-h-[85dvh] w-full flex-col rounded-t-3xl border-t border-[var(--border-stone)] bg-[var(--bg-plaster)] shadow-[var(--shadow-sheet)]"
          >
            <div
              aria-hidden="true"
              className="mx-auto mt-2.5 h-1.5 w-11 rounded-full bg-[var(--border-strong)]"
            />
            <div className="flex items-center justify-between border-b border-[var(--border-stone)] px-5 py-3">
              <h2
                id="mobile-filter-sheet-title"
                className="text-base font-bold text-[var(--ink-obsidian)]"
              >
                {isAr ? "تصفية المقتنيات" : "Filter Marketplace"}
              </h2>
              <div className="flex items-center gap-2">
                {activeFilterCount > 0 ? (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="min-h-[40px] px-2 text-xs font-semibold text-[var(--accent-fustat-hover)]"
                  >
                    {isAr ? "مسح الكل" : "Clear All"}
                  </button>
                ) : null}
                <button
                  ref={closeSheetBtnRef}
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label={isAr ? "إغلاق الفلاتر" : "Close filters"}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-control)] text-[var(--ink-obsidian)]"
                >
                  <CloseIcon size={16} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {renderFacetControls("mobile")}
            </div>

            <div className="border-t border-[var(--border-stone)] bg-[var(--bg-plaster)] px-5 pb-[max(12px,env(safe-area-inset-bottom,0px))] pt-3">
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="khatm-btn-primary min-h-[48px] w-full px-6 text-sm font-semibold"
              >
                {isAr
                  ? `عرض ${filtered.length} قطعة`
                  : `Show ${filtered.length} Pieces`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
