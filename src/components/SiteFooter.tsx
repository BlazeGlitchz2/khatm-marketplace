import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Bdi } from "@/components/Bdi";
import { KhatmBrandMark } from "@/components/KhatmBrandMark";
import { ShieldCheckIcon, TruckIcon } from "@/components/Icons";

export function SiteFooter({ locale }: { locale: "ar" | "en" }) {
  const t = useTranslations("footer");
  const tBrand = useTranslations("brand");
  const tNav = useTranslations("nav");
  const isAr = locale === "ar";
  const year = new Date().getFullYear();

  return (
    <footer className="mt-14 border-t border-[var(--border-stone)] bg-[var(--bg-sand)] pb-[calc(6rem+env(safe-area-inset-bottom,0px))] lg:pb-10">
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <KhatmBrandMark size={30} />
            <div className="flex items-baseline gap-2">
              <span
                className="text-2xl font-bold text-[var(--ink-obsidian)]"
                style={{
                  fontFamily: isAr
                    ? "var(--font-display-ar), serif"
                    : "var(--font-display-en), serif",
                }}
              >
                {tBrand("wordmark")}
              </span>
              <span className="text-xs font-semibold text-[var(--ink-basalt)]">
                <Bdi>{tBrand("latin")}</Bdi>
              </span>
            </div>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-basalt)]">
            {tBrand("companySummary")}
          </p>
          <p className="mt-3 flex items-center gap-2 text-xs text-[var(--ink-basalt)]">
            <TruckIcon size={15} className="shrink-0 text-[var(--accent-nile)]" />
            <span>
              {isAr
                ? "توصيل مغلف ومؤمّن لجميع محافظات مصر عبر بوسطة وشيب بلو."
                : "Insured double-box delivery across all Egyptian governorates via Bosta & ShipBlu."}
            </span>
          </p>
          <p className="mt-2 text-xs text-[var(--ink-basalt)]">
            {t("hostingNote")}
          </p>

          <div className="mt-5">
            <h2 className="text-xs font-semibold text-[var(--ink-obsidian)]">
              {t("paymentsTitle")}
            </h2>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: "Paymob", ltr: true },
                { label: "InstaPay", ltr: true },
                { label: t("cod"), ltr: false },
                { label: "Bosta", ltr: true },
                { label: "ShipBlu", ltr: true },
              ].map(({ label, ltr }) => (
                <li
                  key={label}
                  className="inline-flex items-center rounded-full border border-[var(--border-stone)] bg-[var(--bg-plaster)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-basalt)]"
                >
                  {ltr ? <Bdi>{label}</Bdi> : label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-sm font-bold text-[var(--ink-obsidian)]">
            {isAr ? "السوق والورش" : "Marketplace"}
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li>
              <Link
                href="/objects"
                className="inline-flex min-h-[34px] items-center text-[var(--ink-basalt)] underline-offset-4 hover:text-[var(--ink-obsidian)] hover:underline"
              >
                {tNav("objects")}
              </Link>
            </li>
            <li>
              <Link
                href="/workshops"
                className="inline-flex min-h-[34px] items-center text-[var(--ink-basalt)] underline-offset-4 hover:text-[var(--ink-obsidian)] hover:underline"
              >
                {tNav("workshops")}
              </Link>
            </li>
            <li>
              <Link
                href="/gihaz"
                className="inline-flex min-h-[34px] items-center text-[var(--ink-basalt)] underline-offset-4 hover:text-[var(--ink-obsidian)] hover:underline"
              >
                {tNav("gihaz")}
              </Link>
            </li>
            <li>
              <Link
                href="/commissions"
                className="inline-flex min-h-[34px] items-center text-[var(--ink-basalt)] underline-offset-4 hover:text-[var(--ink-obsidian)] hover:underline"
              >
                {tNav("commissions")}
              </Link>
            </li>
            <li>
              <Link
                href="/studio"
                className="inline-flex min-h-[34px] items-center font-semibold text-[var(--accent-fustat-hover)] underline-offset-4 hover:underline"
              >
                {tNav("studio")}
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h2 className="text-sm font-bold text-[var(--ink-obsidian)]">
            {t("legalTitle")}
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li>
              <Link
                href="/policies/returns"
                className="inline-flex min-h-[34px] items-center text-[var(--ink-basalt)] underline-offset-4 hover:text-[var(--ink-obsidian)] hover:underline"
              >
                {t("returns")}
              </Link>
            </li>
            <li>
              <Link
                href="/policies/privacy"
                className="inline-flex min-h-[34px] items-center text-[var(--ink-basalt)] underline-offset-4 hover:text-[var(--ink-obsidian)] hover:underline"
              >
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link
                href="/policies/artisan-agreement"
                className="inline-flex min-h-[34px] items-center text-[var(--ink-basalt)] underline-offset-4 hover:text-[var(--ink-obsidian)] hover:underline"
              >
                {t("artisanTerms")}
              </Link>
            </li>
          </ul>
          <a
            href="tel:19588"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent-nile)] bg-[var(--bg-plaster)] px-4 py-1.5 text-xs font-semibold text-[var(--accent-nile)] transition-colors duration-150 hover:bg-[var(--bg-linen)]"
          >
            <ShieldCheckIcon size={14} />
            <span>{t("cpa")}</span>
          </a>
        </div>
      </div>

      <div className="border-t border-[var(--border-stone)]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-[var(--ink-basalt)] sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {year} <Bdi>KHATM</Bdi> · {t("rights")}
          </p>
          <p className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-obsidian)]">
            <ShieldCheckIcon size={13} />
            {t("protectedPricing")}
          </p>
        </div>
      </div>
    </footer>
  );
}
