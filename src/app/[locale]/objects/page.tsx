import { setRequestLocale } from "next-intl/server";
import { PRODUCTS } from "@/data/catalog";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export default async function ObjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    region?: string;
    mode?: string;
    q?: string;
    sort?: string;
    gift?: string;
    maxPrice?: string;
    priceBand?: string;
  }>;
}) {
  const { locale: rawLocale } = await params;
  const sp = await searchParams;
  const locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  setRequestLocale(locale);

  const initialCategory = sp.category ?? "all";
  const initialRegion = sp.region ?? "all";
  const initialQuery = sp.q ?? "";
  const initialMode =
    sp.mode === "ready" || sp.mode === "bespoke" ? sp.mode : "all";
  const initialSort =
    sp.sort === "price_asc" ||
    sp.sort === "price_desc" ||
    sp.sort === "curated"
      ? sp.sort
      : "newest";
  const initialGihazOnly = sp.gift === "1";

  const initialPriceBand =
    sp.maxPrice === "500" || sp.priceBand === "under500"
      ? "under500"
      : sp.priceBand === "mid" ||
          sp.priceBand === "high" ||
          sp.priceBand === "over3000"
        ? sp.priceBand
        : "all";

  return (
    <div className="mx-auto max-w-[1360px] px-3 py-3 sm:px-6 lg:px-8 lg:py-8">
      <div className="mb-2 lg:mb-5">
        <h1
          className="text-xl font-bold text-[var(--ink-obsidian)] sm:text-3xl"
          style={{
            fontFamily: isAr
              ? "var(--font-display-ar), serif"
              : "var(--font-display-en), serif",
          }}
        >
          {isAr ? "المقتنيات اليدوية" : "Handmade Marketplace Catalog"}
        </h1>
        <p className="mt-1 hidden max-w-2xl text-sm text-[var(--ink-basalt)] lg:block">
          {isAr
            ? "48 قطعة من 12 ورشة مصرية موثقة بالسعر الشامل للحماية من الكسر وعمولة المنصة."
            : "48 distinct pieces across 12 verified Egyptian workshops with All-In Protected EGP pricing."}
        </p>
      </div>

      <CatalogBrowser
        products={PRODUCTS}
        locale={locale}
        initialCategory={initialCategory}
        initialRegion={initialRegion}
        initialMode={initialMode}
        initialQuery={initialQuery}
        initialSort={initialSort}
        initialGihazOnly={initialGihazOnly}
        initialPriceBand={initialPriceBand}
      />
    </div>
  );
}
