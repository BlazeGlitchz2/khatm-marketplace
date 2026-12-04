import { Link } from "@/i18n/navigation";
import type { WorkshopStorefront } from "@/lib/homepage-rails";
import { Bdi } from "@/components/Bdi";
import { MapPinIcon, ShieldCheckIcon } from "@/components/Icons";

export function WorkshopStorefrontCard({
  storefront,
  locale,
}: {
  storefront: WorkshopStorefront;
  locale: "ar" | "en";
}) {
  const isAr = locale === "ar";
  const { workshop, productCount, previewProducts } = storefront;

  return (
    <article
      data-testid="workshop-storefront-card"
      className="flex flex-col justify-between rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-3.5 text-[var(--ink-obsidian)] shadow-[var(--shadow-card)] transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/workshops/${workshop.slug}`}
            className="group flex min-w-0 items-center gap-2.5"
          >
            <img
              src={workshop.avatarImage}
              alt={isAr ? workshop.nameAr : workshop.nameEn}
              width={44}
              height={44}
              loading="lazy"
              className="h-11 w-11 shrink-0 rounded-full border border-[var(--border-stone)] object-cover"
            />
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-[var(--ink-obsidian)] group-hover:underline">
                {isAr ? workshop.nameAr : workshop.nameEn}
              </h3>
              <p className="mt-0.5 inline-flex max-w-full items-center gap-1 text-xs text-[var(--ink-basalt)]">
                <MapPinIcon size={12} className="shrink-0 text-[var(--accent-fustat-hover)]" />
                <span className="truncate">
                  {isAr ? workshop.locationAr : workshop.locationEn}
                </span>
              </p>
            </div>
          </Link>

          <span className="price-tabular inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--ink-obsidian)] px-2.5 py-1 text-[11px] font-bold text-[#FFFFFF]">
            <Bdi>{productCount}</Bdi>{" "}
            <span>{isAr ? "قطع" : productCount === 1 ? "piece" : "pieces"}</span>
          </span>
        </div>

        <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-nile)]">
          <ShieldCheckIcon size={12} />
          <span>{isAr ? workshop.craftSchoolAr : workshop.craftSchoolEn}</span>
        </p>

        {/* 3-Thumbnail Edge-to-Edge Mini-Grid of Distinct Pieces */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {previewProducts.map((item) => (
            <Link
              key={item.id}
              href={`/objects/${item.slug}`}
              aria-label={isAr ? item.titleAr : item.titleEn}
              className="block aspect-square overflow-hidden rounded-xl bg-[var(--bg-linen)]"
            >
              <img
                src={item.heroImage}
                alt={isAr ? item.titleAr : item.titleEn}
                width={200}
                height={200}
                loading="lazy"
                className="h-full w-full object-cover transition-[filter] duration-200 hover:brightness-[0.95]"
              />
            </Link>
          ))}
        </div>
      </div>

      <Link
        href={`/workshops/${workshop.slug}`}
        className="mt-3.5 inline-flex min-h-[42px] w-full items-center justify-center rounded-full border border-[var(--border-control)] bg-[var(--bg-limestone)] px-4 text-xs font-bold text-[var(--ink-obsidian)] transition-colors duration-150 hover:border-[var(--accent-fustat)] hover:bg-[var(--accent-fustat)] hover:text-[#FFFFFF]"
      >
        {isAr ? "زيارة الورشة" : "Visit Workshop"}
      </Link>
    </article>
  );
}
