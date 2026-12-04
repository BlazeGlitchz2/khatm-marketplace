import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { DEPARTMENTS, PRODUCTS, WORKSHOPS } from "@/data/catalog";
import { buildHomepageRails } from "@/lib/homepage-rails";
import { CraftCard } from "@/components/CraftCard";
import { WorkshopAtlasBand } from "@/components/WorkshopAtlasBand";
import { Bdi } from "@/components/Bdi";
import {
  CreditCardIcon,
  GiftIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SparkHammerIcon,
  StoreIcon,
  TruckIcon,
} from "@/components/Icons";

const DEPARTMENT_THUMBS: Record<string, string> = {
  "ceramics-pottery": "/images/crafts/craft-fayoum-turquoise-bowl.webp",
  "textiles-kilims": "/images/crafts/craft-old-cairo-kilim.webp",
  "brass-copper": "/images/crafts/craft-darb-brass-lantern.webp",
  "leather-goods": "/images/crafts/craft-leather-crossbody.webp",
  "glass-wood": "/images/crafts/craft-wood-mother-of-pearl.webp",
  "jewelry-tally": "/images/crafts/craft-nubia-silver-basket.webp",
};

const HERO_SPOTLIGHT_WORKSHOPS = [
  {
    workshopSlug: "warshat-qarun-fustat",
    craftImage: "/images/crafts/craft-fayoum-turquoise-bowl.webp",
    tagAr: "فخار الفيوم",
    tagEn: "Fayoum Pottery",
  },
  {
    workshopSlug: "beit-el-khayamiya",
    craftImage: "/images/crafts/craft-khayamiya-cushion.webp",
    tagAr: "خيامية القاهرة",
    tagEn: "Cairo Khayamiya",
  },
  {
    workshopSlug: "abnaa-eissa-darb",
    craftImage: "/images/crafts/craft-darb-brass-lantern.webp",
    tagAr: "نحاس الدرب الأحمر",
    tagEn: "El-Darb Brass",
  },
];

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  setRequestLocale(locale);

  const t = await getTranslations("home");
  const rails = buildHomepageRails(PRODUCTS, WORKSHOPS);
  const featuredProduct = PRODUCTS[0]!;

  const budgetBands = [
    {
      href: "/objects?maxPrice=500",
      titleAr: "أقل من 500 ج.م",
      titleEn: "Under 500 EGP",
      count: rails.priceBandCounts.under500,
    },
    {
      href: "/objects?priceBand=mid",
      titleAr: "500 إلى 1,499 ج.م",
      titleEn: "500 to 1,499 EGP",
      count: rails.priceBandCounts.mid,
    },
    {
      href: "/objects?priceBand=high",
      titleAr: "1,500 إلى 3,000 ج.م",
      titleEn: "1,500 to 3,000 EGP",
      count: rails.priceBandCounts.high,
    },
    {
      href: "/objects?priceBand=over3000",
      titleAr: "تفصيل فاخر +3,000 ج.م",
      titleEn: "Heirloom 3,000+ EGP",
      count: rails.priceBandCounts.over3000,
    },
  ];

  return (
    <div>
      {/* 1A. Frameless Visual Department Strip (No Outer Box Borders) */}
      <nav
        aria-label={isAr ? "أقسام السوق" : "Marketplace Departments"}
        className="border-b border-[var(--border-stone)] bg-[var(--bg-plaster)]"
      >
        <div className="mx-auto max-w-[1360px] px-2.5 py-2.5 sm:px-6 lg:px-8 lg:py-3">
          <div className="no-scrollbar flex snap-x snap-mandatory items-start gap-3.5 overflow-x-auto [&>*]:snap-start lg:grid lg:grid-cols-6 lg:gap-4">
            {DEPARTMENTS.map((dept) => {
              const count = rails.departmentCounts[dept.slug] ?? 0;
              return (
                <Link
                  key={dept.slug}
                  href={`/objects?category=${dept.slug}`}
                  className="group flex shrink-0 items-center gap-2.5 rounded-xl py-0.5 transition-colors duration-150"
                >
                  <img
                    src={
                      DEPARTMENT_THUMBS[dept.slug] ??
                      "/images/crafts/hero-tunis-pottery.webp"
                    }
                    alt={isAr ? dept.labelAr : dept.labelEn}
                    width={52}
                    height={52}
                    fetchPriority="high"
                    className="h-12 w-12 shrink-0 rounded-2xl object-cover transition-[filter] duration-200 group-hover:brightness-[0.96]"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--ink-obsidian)] group-hover:text-[var(--accent-fustat-hover)] group-hover:underline">
                      {isAr ? dept.shortAr : dept.shortEn}
                    </p>
                    <p className="price-tabular text-[11px] font-medium text-[var(--ink-basalt)]">
                      <Bdi>{count}</Bdi> {isAr ? "قطعة" : "items"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* 1B. Circular Workshop Story Bar (Mobile + Desktop Multi-Seller Presence) */}
      <div className="border-b border-[var(--border-stone)] bg-[var(--bg-limestone)]">
        <div className="mx-auto max-w-[1360px] px-2.5 py-2 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex snap-x snap-mandatory items-center gap-3 overflow-x-auto [&>*]:snap-start">
            <span className="shrink-0 text-[11px] font-bold text-[var(--accent-nile)]">
              {isAr ? "الورش:" : "Workshops:"}
            </span>
            {WORKSHOPS.map((w) => (
              <Link
                key={w.slug}
                href={`/workshops/${w.slug}`}
                className="group inline-flex shrink-0 items-center gap-1.5 rounded-full py-0.5 pe-2 text-xs font-medium text-[var(--ink-obsidian)] hover:text-[var(--accent-fustat-hover)]"
              >
                <img
                  src={w.avatarImage}
                  alt={isAr ? w.nameAr : w.nameEn}
                  width={28}
                  height={28}
                  className="h-7 w-7 shrink-0 rounded-full border border-[var(--border-strong)] object-cover ring-1 ring-transparent transition-shadow duration-150 group-hover:ring-[var(--accent-fustat)]"
                />
                <span className="whitespace-nowrap text-[11px] font-semibold group-hover:underline">
                  {isAr ? w.nameAr : w.nameEn}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 1C. Desktop Editorial Multi-Workshop Discovery Header (Edge-to-Edge Photos + Scrims) */}
      <section className="hidden border-b border-[var(--border-stone)] bg-[var(--bg-plaster)] lg:block">
        <div className="mx-auto grid max-w-[1360px] grid-cols-12 items-center gap-7 px-8 py-5">
          <div className="col-span-4">
            <p className="text-xs font-bold text-[var(--accent-nile)]">
              {t("exhibitionLabel")}
            </p>
            <h1
              className="mt-1.5 text-[clamp(1.7rem,2.45vw,2.25rem)] font-bold leading-[1.16] text-[var(--ink-obsidian)]"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {t("heroHeadline")}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-basalt)]">
              {t("heroBody")}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
              <Link
                href="/objects"
                className="khatm-btn-primary inline-flex min-h-[42px] items-center px-5 text-xs font-semibold"
              >
                {t("primaryCta")}
              </Link>
              <Link
                href="/studio"
                className="khatm-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs font-semibold"
              >
                <StoreIcon size={14} />
                <span>{isAr ? "افتح متجر ورشتك" : "Open Your Workshop"}</span>
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[var(--accent-nile)]">
              <Link href="/objects?maxPrice=500" className="hover:underline">
                {t("under500Pill")}
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/objects?mode=ready" className="hover:underline">
                {t("readyShipPill")}
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/gihaz" className="hover:underline">
                {isAr ? "تجهيز العروسة" : "Bridal Gihaz"}
              </Link>
            </div>
          </div>

          {/* 8 cols: 3 Edge-to-Edge Seller Studio Tiles with Dark Gradient Scrim */}
          <div className="col-span-8 grid grid-cols-3 gap-3.5">
            {HERO_SPOTLIGHT_WORKSHOPS.map((spot) => {
              const workshop = WORKSHOPS.find(
                (w) => w.slug === spot.workshopSlug,
              );
              if (!workshop) return null;
              const count = PRODUCTS.filter(
                (p) => p.workshopSlug === workshop.slug,
              ).length;
              return (
                <Link
                  key={workshop.slug}
                  href={`/workshops/${workshop.slug}`}
                  className="group relative h-[236px] overflow-hidden rounded-2xl bg-[var(--bg-linen)]"
                >
                  <img
                    src={spot.craftImage}
                    alt={isAr ? workshop.nameAr : workshop.nameEn}
                    width={520}
                    height={380}
                    fetchPriority="high"
                    className="h-full w-full object-cover transition-[filter] duration-200 group-hover:brightness-[0.95]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#181614]/85 via-[#181614]/25 to-transparent"
                  />
                  <span className="absolute start-2.5 top-2.5 rounded-full bg-[#181614]/75 px-2.5 py-0.5 text-[10px] font-semibold text-[#FFFFFF] backdrop-blur-xs">
                    {isAr ? spot.tagAr : spot.tagEn}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-3 text-[#FFFFFF]">
                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={workshop.avatarImage}
                        alt={isAr ? workshop.nameAr : workshop.nameEn}
                        width={30}
                        height={30}
                        className="h-8 w-8 shrink-0 rounded-full border border-[#FFFFFF]/70 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold group-hover:underline">
                          {isAr ? workshop.nameAr : workshop.nameEn}
                        </p>
                        <p className="inline-flex items-center gap-1 truncate text-[10px] text-[#FFFFFF]/85">
                          <MapPinIcon size={10} />
                          <span>
                            {isAr ? workshop.locationAr : workshop.locationEn}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span className="price-tabular shrink-0 rounded-full bg-[#FFFFFF]/20 px-2 py-0.5 text-[10px] font-bold text-[#FFFFFF] backdrop-blur-xs">
                      <Bdi>{count}</Bdi> {isAr ? "قطع" : "pcs"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Rail 1: Dense 5-Column Frameless Marketplace Grid (10 Deduplicated SKUs) */}
      <section className="mx-auto max-w-[1360px] px-3 pb-8 pt-4 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2
              className="text-lg font-bold text-[var(--ink-obsidian)] sm:text-2xl"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {t("newArrivalsTitle")}
            </h2>
            <p className="hidden text-xs text-[var(--ink-basalt)] sm:mt-0.5 sm:block sm:text-sm">
              {t("newArrivalsSub")}
            </p>
          </div>
          <Link
            href="/objects?sort=newest"
            className="inline-flex min-h-[38px] shrink-0 items-center text-xs font-bold text-[var(--accent-nile)] underline-offset-4 hover:underline"
          >
            {t("viewAll")} (<Bdi>{PRODUCTS.length}</Bdi>)
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-5">
          {rails.newArrivals.map((product) => (
            <CraftCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      </section>

      {/* Rail 2: Full-Bleed Deep Nile Teal Workshop Storefronts + Stylized Egypt Map */}
      <WorkshopAtlasBand
        storefronts={rails.workshopStorefronts}
        locale={locale}
        title={t("shopByWorkshopTitle")}
        subtitle={t("shopByWorkshopSub")}
      />

      {/* Rail 3: Clean Marketplace Budget Bar */}
      <section className="border-b border-[var(--border-stone)] bg-[var(--bg-plaster)]">
        <div className="mx-auto max-w-[1360px] px-3 py-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {budgetBands.map((band) => (
              <Link
                key={band.href}
                href={band.href}
                className="group flex items-center justify-between gap-2 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-limestone)] px-4 py-3 transition-colors duration-150 hover:border-[var(--accent-nile)] hover:bg-[var(--bg-sand)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[var(--ink-obsidian)] sm:text-sm">
                    {isAr ? band.titleAr : band.titleEn}
                  </p>
                  <p className="price-tabular text-[11px] text-[var(--ink-basalt)]">
                    <Bdi>{band.count}</Bdi> {isAr ? "قطعة متاحة" : "available"}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-bold text-[var(--accent-fustat-hover)] group-hover:underline">
                  {isAr ? "تصفح" : "Shop"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Rail 4: Gifts & Crafts Under 500 EGP (5 Deduplicated Frameless Cards) */}
      <section className="mx-auto max-w-[1360px] px-3 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2
              className="text-lg font-bold text-[var(--ink-obsidian)] sm:text-2xl"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {t("under500Title")}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-basalt)] sm:text-sm">
              {t("under500Sub")}
            </p>
          </div>
          <Link
            href="/objects?maxPrice=500"
            className="inline-flex min-h-[38px] shrink-0 items-center text-xs font-bold text-[var(--accent-nile)] underline-offset-4 hover:underline"
          >
            {t("viewAll")} (<Bdi>{rails.priceBandCounts.under500}</Bdi>)
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-x-2.5 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-5">
          {rails.under500.map((product) => (
            <CraftCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      </section>

      {/* Rail 5: Ready to Ship in 48 Hours (5 Deduplicated Frameless Cards) */}
      <section className="border-t border-[var(--border-stone)] bg-[var(--bg-plaster)]">
        <div className="mx-auto max-w-[1360px] px-3 py-8 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2
                className="text-lg font-bold text-[var(--ink-obsidian)] sm:text-2xl"
                style={{
                  fontFamily: isAr
                    ? "var(--font-display-ar), serif"
                    : "var(--font-display-en), serif",
                }}
              >
                {t("readyToShipTitle")}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-basalt)] sm:text-sm">
                {t("readyToShipSub")}
              </p>
            </div>
            <Link
              href="/objects?mode=ready"
              className="inline-flex min-h-[38px] shrink-0 items-center text-xs font-bold text-[var(--accent-nile)] underline-offset-4 hover:underline"
            >
              {t("viewAll")}
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-x-2.5 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-5">
            {rails.readyToShip.map((product) => (
              <CraftCard key={product.id} product={product} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* Rail 6: Curated Occasions + Photographic "Sell on KHATM" Editorial Split */}
      <section className="mx-auto max-w-[1360px] px-3 pb-10 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            href="/gihaz"
            className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-sand)] p-5 transition-colors duration-150 hover:border-[var(--accent-nile)]"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-nile)]">
                <GiftIcon size={15} />
                <span>{isAr ? "تجهيز العروسة وهدايا" : "Curated Hub"}</span>
              </span>
              <h3 className="mt-1 text-lg font-bold text-[var(--ink-obsidian)]">
                {isAr ? "تجهيز البيت وهدايا الضيافة" : "Bridal Gihaz & Hosting Sets"}
              </h3>
              <p className="mt-1 text-xs text-[var(--ink-basalt)]">
                {isAr
                  ? "أطقم متناسقة من خزف الفيوم وأخميم والصاغة بتغليف مزدوج."
                  : "Coordinated stoneware, linen, and brass gift sets with double-box protection."}
              </p>
            </div>
            <span className="khatm-btn-secondary shrink-0 px-4 py-2 text-xs font-semibold">
              {isAr ? "تصفح" : "Open"}
            </span>
          </Link>

          <Link
            href="/commissions"
            className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 transition-colors duration-150 hover:border-[var(--accent-nile)]"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-fustat-hover)]">
                <SparkHammerIcon size={15} />
                <span>{isAr ? "تفصيل خاص" : "Custom Orders"}</span>
              </span>
              <h3 className="mt-1 text-lg font-bold text-[var(--ink-obsidian)]">
                {isAr ? "تفصيل بالمقاس واللون (مادة 41)" : "Bespoke Workshop Commissions"}
              </h3>
              <p className="mt-1 text-xs text-[var(--ink-basalt)]">
                {isAr
                  ? "سجاد كليم وشنط جلد وشال تلي بمقاسك الخاص ومقدم 20%."
                  : "Custom-sized kilims, leather totes, and Assiut tally with 20% deposit."}
              </p>
            </div>
            <span className="khatm-btn-secondary shrink-0 px-4 py-2 text-xs font-semibold">
              {isAr ? "تصفح" : "Open"}
            </span>
          </Link>
        </div>

        {/* Photographic Seller Onboarding & Transparent Pricing Band */}
        <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] shadow-[var(--shadow-card)] lg:grid-cols-12">
          <div className="aspect-[16/9] overflow-hidden bg-[var(--bg-linen)] lg:col-span-4 lg:aspect-auto">
            <img
              src="/images/crafts/hero-artisan-wheel.webp"
              alt={
                isAr
                  ? "حرفي مصري يشكل الخزف في ورشته على الدولاب"
                  : "Egyptian master potter crafting ceramic vessels at the wheel"
              }
              width={800}
              height={600}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6 lg:col-span-8">
            <div>
              <p className="text-xs font-bold text-[var(--accent-fustat-hover)]">
                {t("transparentHeading")}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-basalt)]">
                {t("transparentLead")}
              </p>

              <dl className="mt-4 grid grid-cols-3 gap-3 border-y border-[var(--border-stone)] py-3 text-xs">
                <div>
                  <dt className="text-[var(--ink-basalt)]">
                    {isAr ? "صافي الورشة" : "Workshop Net"}
                  </dt>
                  <dd className="price-tabular mt-0.5 text-sm font-bold text-[var(--ink-obsidian)]">
                    <Bdi>{featuredProduct.pricing.sellerNetEgp}</Bdi>{" "}
                    {isAr ? "ج.م" : "EGP"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-basalt)]">
                    {isAr ? "عمولة + حماية" : "Fee + Buffer"}
                  </dt>
                  <dd className="price-tabular mt-0.5 text-sm font-bold text-[var(--ink-obsidian)]">
                    <Bdi>
                      {featuredProduct.pricing.commissionEgp +
                        featuredProduct.pricing.bufferEgp}
                    </Bdi>{" "}
                    {isAr ? "ج.م" : "EGP"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--ink-basalt)]">
                    {isAr ? "سعر الواجهة" : "All-In Price"}
                  </dt>
                  <dd className="price-tabular mt-0.5 text-sm font-bold text-[var(--accent-fustat-hover)]">
                    <Bdi>{featuredProduct.pricing.frontPriceEgp}</Bdi>{" "}
                    {isAr ? "ج.م" : "EGP"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-[var(--ink-obsidian)]">
                <li className="inline-flex items-center gap-1">
                  <ShieldCheckIcon size={14} className="text-[var(--accent-nile)]" />
                  <span>{isAr ? "حماية القانون 181/2018" : "Law 181/2018"}</span>
                </li>
                <li className="inline-flex items-center gap-1">
                  <TruckIcon size={14} className="text-[var(--accent-nile)]" />
                  <span>{isAr ? "بوسطة وشيب بلو" : "Bosta & ShipBlu"}</span>
                </li>
                <li className="inline-flex items-center gap-1">
                  <CreditCardIcon size={14} className="text-[var(--accent-nile)]" />
                  <span>{isAr ? "باي موب وكاش عند الاستلام" : "Paymob & COD"}</span>
                </li>
              </ul>

              <Link
                href="/studio"
                className="khatm-btn-primary inline-flex min-h-[44px] items-center justify-center px-6 text-xs font-semibold"
              >
                {t("studioPromptCta")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
