import { setRequestLocale } from "next-intl/server";
import { PRODUCTS, WORKSHOPS } from "@/data/catalog";
import { buildHomepageRails } from "@/lib/homepage-rails";
import { WorkshopStorefrontCard } from "@/components/WorkshopStorefrontCard";
import { Bdi } from "@/components/Bdi";

export default async function WorkshopsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  setRequestLocale(locale);

  const { workshopStorefronts } = buildHomepageRails(PRODUCTS, WORKSHOPS);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-8 max-w-2xl">
        <h1
          className="text-2xl font-bold text-[var(--ink-obsidian)] sm:text-4xl"
          style={{
            fontFamily: isAr
              ? "var(--font-display-ar), serif"
              : "var(--font-display-en), serif",
          }}
        >
          {isAr
            ? "الورش المصرية الموثقة"
            : "Verified Egyptian Craft Workshops"}
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-basalt)] sm:text-base">
          {isAr ? (
            <>
              <Bdi>{WORKSHOPS.length}</Bdi> ورشة موثقة تقدم{" "}
              <Bdi>{PRODUCTS.length}</Bdi> قطعة أصلية مباشرة من الحرفيين في ستة مراكز مصرية.
            </>
          ) : (
            <>
              <Bdi>{WORKSHOPS.length}</Bdi> verified maker storefronts offering{" "}
              <Bdi>{PRODUCTS.length}</Bdi> handcrafted pieces across six Egyptian craft hubs.
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {workshopStorefronts.map((storefront) => (
          <WorkshopStorefrontCard
            key={storefront.workshop.slug}
            storefront={storefront}
            locale={locale}
          />
        ))}
      </div>
    </div>
  );
}
