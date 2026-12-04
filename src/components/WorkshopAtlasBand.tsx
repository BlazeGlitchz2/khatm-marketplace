"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { CRAFT_REGIONS, PRODUCTS } from "@/data/catalog";
import type { WorkshopStorefront } from "@/lib/homepage-rails";
import { WorkshopStorefrontCard } from "@/components/WorkshopStorefrontCard";
import { EgyptSatelliteAtlasMap } from "@/components/EgyptSatelliteAtlasMap";
import { Bdi } from "@/components/Bdi";
import { MapPinIcon, StoreIcon } from "@/components/Icons";

const REGION_METADATA = CRAFT_REGIONS.map((region) => ({
  ...region,
  productCount: PRODUCTS.filter((p) => p.regionId === region.id).length,
})).filter((r) => r.productCount > 0);

export function WorkshopAtlasBand({
  storefronts,
  locale,
  title,
  subtitle,
}: {
  storefronts: WorkshopStorefront[];
  locale: "ar" | "en";
  title: string;
  subtitle: string;
}) {
  const isAr = locale === "ar";
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const [showAllWorkshops, setShowAllWorkshops] = useState(false);

  const filteredStorefronts = useMemo(() => {
    if (!activeRegionId) return storefronts;
    return storefronts.filter((s) => s.workshop.regionId === activeRegionId);
  }, [storefronts, activeRegionId]);

  const displayedStorefronts = showAllWorkshops
    ? filteredStorefronts
    : filteredStorefronts.slice(0, 6);

  const activeRegion = REGION_METADATA.find((r) => r.id === activeRegionId);

  return (
    <section
      id="craft-atlas"
      className="scroll-mt-24 bg-[var(--accent-nile)] py-10 text-[#FFFFFF] lg:py-12"
    >
      <div className="mx-auto max-w-[1360px] px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 border-b border-[#FFFFFF]/15 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold text-[#EAD1A4]">
              {isAr ? "متاجر الحرفيين المستقلة" : "Verified Maker Storefronts"}
            </p>
            <h2
              className="mt-1 text-2xl font-bold text-[#FFFFFF] sm:text-3xl"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {title}
            </h2>
            <p className="mt-1 max-w-2xl text-xs text-[#FFFFFF]/80 sm:text-sm">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeRegion ? (
              <button
                type="button"
                onClick={() => setActiveRegionId(null)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FFFFFF] px-3.5 text-xs font-bold text-[var(--accent-nile)]"
              >
                <span>{isAr ? activeRegion.nameAr : activeRegion.nameEn}</span>
                <span aria-hidden="true">×</span>
              </button>
            ) : null}

            <Link
              href="/workshops"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#FFFFFF]/35 px-4 text-xs font-semibold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FFFFFF]/10"
            >
              <StoreIcon size={14} />
              <span>
                {isAr
                  ? `كل الورش (${storefronts.length})`
                  : `All Workshops (${storefronts.length})`}
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* 8 cols: Swipeable snap rail on mobile, 2-col crisp grid on tablet/desktop */}
          <div className="lg:col-span-8">
            <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 [&>*]:w-[82vw] [&>*]:max-w-[320px] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-auto sm:[&>*]:max-w-none">
              {displayedStorefronts.map((storefront) => (
                <WorkshopStorefrontCard
                  key={storefront.workshop.slug}
                  storefront={storefront}
                  locale={locale}
                />
              ))}
            </div>

            {filteredStorefronts.length > 6 ? (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllWorkshops((v) => !v)}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#FFFFFF]/40 bg-[#FFFFFF]/10 px-6 text-xs font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#FFFFFF]/20"
                >
                  {showAllWorkshops
                    ? isAr
                      ? "عرض ورش أقل"
                      : "Show Fewer Workshops"
                    : isAr
                      ? `عرض جميع الورش (${filteredStorefronts.length})`
                      : `Show All ${filteredStorefronts.length} Workshops`}
                </button>
              </div>
            ) : null}
          </div>

          {/* 4 cols: Real Esri World Imagery Egypt & Nile Craft Atlas */}
          <aside className="overflow-hidden rounded-2xl border border-[#FFFFFF]/15 bg-[var(--bg-limestone)] text-[var(--ink-obsidian)] shadow-[var(--shadow-card)] lg:sticky lg:top-24 lg:col-span-4">
            <div className="border-b border-[var(--border-stone)] bg-[var(--bg-sand)] px-4 py-3">
              <h3
                className="text-base font-bold text-[var(--ink-obsidian)]"
                style={{
                  fontFamily: isAr
                    ? "var(--font-display-ar), serif"
                    : "var(--font-display-en), serif",
                }}
              >
                {isAr ? "أطلس النيل الحرفي" : "Nile Craft Atlas"}
              </h3>
              <p className="mt-0.5 text-[11px] text-[var(--ink-basalt)]">
                {isAr
                  ? "اضغط على أي مركز حرفي على خريطة الأقمار الصناعية لتصفية الورش."
                  : "Select any hub on the satellite map to filter workshops."}
              </p>
            </div>

            <div className="p-3.5">
              <EgyptSatelliteAtlasMap
                regions={REGION_METADATA}
                activeRegionId={activeRegionId}
                onSelectRegion={setActiveRegionId}
                locale={locale}
              />

              <div className="mt-3 flex flex-col gap-1">
                <button
                  type="button"
                  aria-pressed={activeRegionId === null}
                  onClick={() => setActiveRegionId(null)}
                  className={`flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 text-start text-xs font-semibold transition-colors duration-150 ${
                    activeRegionId === null
                      ? "bg-[var(--accent-nile)] text-[#FFFFFF]"
                      : "text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                  }`}
                >
                  <MapPinIcon size={13} className="shrink-0" />
                  <span>{isAr ? "كل المراكز" : "All Hubs"}</span>
                  <span className="price-tabular ms-auto text-xs opacity-85">
                    <Bdi>{PRODUCTS.length}</Bdi>
                  </span>
                </button>

                {REGION_METADATA.map((region) => {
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
                      className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-start text-xs transition-colors duration-150 ${
                        selected
                          ? "bg-[var(--accent-nile)] font-bold text-[#FFFFFF]"
                          : "font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                      }`}
                    >
                      <span className="truncate">
                        {isAr ? region.nameAr : region.nameEn}
                      </span>
                      <span className="price-tabular shrink-0 text-[11px] opacity-80">
                        <Bdi>{region.productCount}</Bdi>
                      </span>
                    </button>
                  );
                })}
              </div>

              <Link
                href={
                  activeRegionId
                    ? `/objects?region=${activeRegionId}`
                    : "/objects"
                }
                className="khatm-btn-primary mt-3 inline-flex min-h-[42px] w-full items-center justify-center px-4 text-xs font-semibold"
              >
                {activeRegion
                  ? isAr
                    ? `تصفح قطع ${activeRegion.nameAr}`
                    : `Shop ${activeRegion.nameEn}`
                  : isAr
                    ? "تصفح كل المقتنيات"
                    : "Explore All Objects"}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
