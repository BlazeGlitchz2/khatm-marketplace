import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import {
  getProductsByWorkshop,
  getWorkshopBySlug,
  WORKSHOPS,
} from "@/data/catalog";
import { CraftCard } from "@/components/CraftCard";
import { Link } from "@/i18n/navigation";
import { ShieldCheckIcon } from "@/components/Icons";

export function generateStaticParams() {
  return WORKSHOPS.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  const workshop = getWorkshopBySlug(slug);
  if (!workshop) return {};

  return {
    title:
      locale === "ar"
        ? `${workshop.nameAr} | خَتم`
        : `${workshop.nameEn} | KHATM`,
    description: locale === "ar" ? workshop.storyAr : workshop.storyEn,
  };
}

export default async function WorkshopDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  setRequestLocale(locale);

  const workshop = getWorkshopBySlug(slug);
  if (!workshop) notFound();

  const works = getProductsByWorkshop(workshop.slug);

  return (
    <div>
      {/* 2px Fustat Terracotta Scroll-Driven Provenance Thread (Baseline 2026) */}
      <div
        className="provenance-scroll-thread sticky top-[69px] z-20 h-[2px] w-full bg-[var(--accent-fustat)]"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label={isAr ? "مسار التنقل" : "Breadcrumb"}>
          <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-[var(--ink-basalt)]">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center rounded-full px-2 hover:bg-[var(--bg-sand)] hover:text-[var(--ink-obsidian)]"
              >
                {isAr ? "الرئيسية" : "Home"}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/workshops"
                className="inline-flex min-h-[44px] items-center rounded-full px-2 hover:bg-[var(--bg-sand)] hover:text-[var(--ink-obsidian)]"
              >
                {isAr ? "الورش" : "Workshops"}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li
              aria-current="page"
              className="max-w-[55vw] truncate px-2 font-semibold text-[var(--ink-obsidian)] sm:max-w-md"
            >
              {isAr ? workshop.nameAr : workshop.nameEn}
            </li>
          </ol>
        </nav>

        {/* Documentary Workshop Header */}
        <section className="mt-3 grid grid-cols-1 overflow-hidden rounded-[24px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] shadow-[var(--shadow-card)] lg:grid-cols-12">
          <div className="border-b border-[var(--border-stone)] bg-[var(--bg-linen)] lg:col-span-6 lg:border-b-0 lg:border-e">
            <img
              src={workshop.coverImage}
              alt={isAr ? workshop.nameAr : workshop.nameEn}
              width={1200}
              height={900}
              fetchPriority="high"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--accent-nile)]">
                  {isAr ? workshop.locationAr : workshop.locationEn}
                </span>
                {workshop.isVerifiedSeal ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-nile)] px-3 py-1 text-xs font-semibold text-[var(--accent-nile)]">
                    <ShieldCheckIcon size={13} />
                    <span>{isAr ? "خَتم الورشة الموثقة" : "Verified Khatm Seal"}</span>
                  </span>
                ) : null}
              </div>

              <div className="mt-3 flex items-center gap-3">
                <img
                  src={workshop.avatarImage}
                  alt={isAr ? workshop.masterArtisanAr : workshop.masterArtisanEn}
                  width={56}
                  height={56}
                  className="h-14 w-14 shrink-0 rounded-full border border-[var(--border-stone)] object-cover"
                />
                <div>
                  <h1
                    className="text-2xl font-bold text-[var(--ink-obsidian)] sm:text-3xl"
                    style={{
                      fontFamily: isAr
                        ? "var(--font-display-ar), serif"
                        : "var(--font-display-en), serif",
                    }}
                  >
                    {isAr ? workshop.nameAr : workshop.nameEn}
                  </h1>
                  <p className="mt-0.5 text-sm font-medium text-[var(--ink-basalt)]">
                    {isAr ? workshop.masterArtisanAr : workshop.masterArtisanEn} ·{" "}
                    {isAr ? workshop.sinceLabelAr : workshop.sinceLabelEn}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-base leading-relaxed text-[var(--ink-basalt)]">
                {isAr ? workshop.storyAr : workshop.storyEn}
              </p>
            </div>

            <div className="mt-6 border-t border-[var(--border-stone)] pt-4">
              <p className="text-xs font-semibold text-[var(--ink-obsidian)]">
                {isAr ? "من كواليس العمل اليدوي" : "From the Workshop Floor"}
              </p>
              <p className="mt-1 text-sm text-[var(--ink-basalt)]">
                {isAr ? workshop.processNoteAr : workshop.processNoteEn}
              </p>
            </div>
          </div>
        </section>

        {/* Works by this Workshop */}
        <section className="mt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-stone)] pb-3">
            <h2 className="text-2xl font-bold text-[var(--ink-obsidian)]">
              {isAr ? "أعمال الورشة المتاحة" : "Objects From This Workshop"}
            </h2>
            <p className="text-sm font-semibold text-[var(--ink-basalt)]">
              {isAr ? `${works.length} قطعة` : `${works.length} pieces`}
            </p>
          </div>

          {works.length === 0 ? (
            <div className="mt-6 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] px-6 py-10 text-center">
              <p className="text-sm text-[var(--ink-basalt)]">
                {isAr
                  ? "لا توجد قطع منشورة لهذه الورشة حالياً. استعرض ورشاً أخرى أو اطلب تفصيلاً خاصاً."
                  : "No published pieces from this workshop right now. Explore other workshops or request a custom commission."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/objects"
                  className="khatm-btn-primary inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
                >
                  {isAr ? "تصفّح كل المقتنيات" : "Browse All Objects"}
                </Link>
                <Link
                  href="/workshops"
                  className="khatm-btn-secondary inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
                >
                  {isAr ? "العودة إلى الورش" : "Back to Workshops"}
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {works.map((product) => (
                <CraftCard key={product.id} product={product} locale={locale} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
