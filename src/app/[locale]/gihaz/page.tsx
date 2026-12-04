import { setRequestLocale } from "next-intl/server";
import { PRODUCTS } from "@/data/catalog";
import { CraftCard } from "@/components/CraftCard";
import { GihazBundleButton } from "@/components/GihazBundleButton";
import { Bdi } from "@/components/Bdi";
import { Link } from "@/i18n/navigation";

export default async function GihazPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  setRequestLocale(locale);

  const gihazProducts = PRODUCTS.filter((p) => p.gihazReady);
  const hostingSet = [
    { slug: "tunis-cobalt-stoneware-pitcher", variantId: "cobalt-earth" },
    { slug: "akhmim-handloomed-cotton-throw", variantId: "indigo-stripe" },
    { slug: "elsagha-hammered-brass-coffee-set", variantId: "set-2pc" },
  ];

  const hostingSetDetails = hostingSet.flatMap((entry) => {
    const product = PRODUCTS.find((item) => item.slug === entry.slug);
    if (!product) return [];
    const variant = product.variants.find((v) => v.id === entry.variantId);
    if (!variant) return [];
    return [{ ...entry, product, variant }];
  });

  const hostingSetTotal = hostingSetDetails.reduce(
    (acc, entry) => acc + entry.product.pricing.frontPriceEgp,
    0,
  );

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1
          className="text-3xl font-bold text-[var(--ink-obsidian)] sm:text-4xl"
          style={{
            fontFamily: isAr
              ? "var(--font-display-ar), serif"
              : "var(--font-display-en), serif",
          }}
        >
          {isAr ? "تجهيز البيت وهدايا الضيافة" : "Gihaz & Egyptian Gifting Sets"}
        </h1>
        <p className="mt-2 text-base text-[var(--ink-basalt)]">
          {isAr
            ? "مجموعات منتقاة لتجهيز العرائس ومناسبات رمضان والعيد، من خزف قرية تونس ومنسوجات أخميم ونحاس الصاغة."
            : "Curated bridal home (Gihaz) and seasonal hosting sets pairing Tunis stoneware, Akhmim cotton, and El-Sagha brass."}
        </p>
      </div>

      {/* Curated Hosting Bundle Box */}
      {hostingSetDetails.length > 0 ? (
        <section className="mb-12 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-semibold text-[var(--accent-nile)]">
                {isAr
                  ? `طقم الضيافة الكامل (${hostingSetDetails.length} قطع موثّقة)`
                  : `Curated Hosting Set (${hostingSetDetails.length} Verified Pieces)`}
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[var(--ink-obsidian)]">
                {isAr
                  ? "مائدة الفيوم والصاغة وأخميم"
                  : "Tunis Pitcher, Akhmim Throw & El-Sagha Brass Set"}
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-basalt)]">
                {isAr
                  ? "إجمالي شامل الحماية مع تغليف مزدوج للشحن الهش وخصم فوري 2% عند اختيار الدفع المسبق للطلبات من 700 ج.م."
                  : "Includes double-box fragile transit protection and a 2% instant incentive on prepaid orders from 700 EGP."}
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <span className="price-tabular text-xl font-bold text-[var(--ink-obsidian)]">
                <Bdi>{hostingSetTotal.toLocaleString("en-US")}</Bdi>{" "}
                {isAr ? "ج.م" : "EGP"}
              </span>
              <GihazBundleButton items={hostingSet} locale={locale} />
            </div>
          </div>

          <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--border-stone)] pt-5 sm:grid-cols-3">
            {hostingSetDetails.map(({ product, variant }) => (
              <li key={product.id} className="flex items-center gap-3">
                <img
                  src={product.heroImage}
                  alt={isAr ? product.titleAr : product.titleEn}
                  width={64}
                  height={80}
                  loading="lazy"
                  className="h-20 w-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <Link
                    href={`/objects/${product.slug}`}
                    className="block text-sm font-semibold leading-snug text-[var(--ink-obsidian)] hover:underline underline-offset-4"
                  >
                    {isAr ? product.titleAr : product.titleEn}
                  </Link>
                  <p className="mt-0.5 text-xs text-[var(--ink-basalt)]">
                    {isAr ? variant.labelAr : variant.labelEn}
                  </p>
                  <p className="price-tabular mt-1 text-xs font-semibold text-[var(--ink-obsidian)]">
                    <Bdi>{product.pricing.frontPriceEgp.toLocaleString("en-US")}</Bdi>{" "}
                    {isAr ? "ج.م" : "EGP"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-stone)] pb-3">
        <h2 className="text-2xl font-bold text-[var(--ink-obsidian)]">
          {isAr ? "قطع الجهاز والهدايا المتاحة" : "Gihaz & Gift-Ready Pieces"}
        </h2>
        <p className="text-sm font-semibold text-[var(--ink-basalt)]">
          {isAr
            ? `${gihazProducts.length} قطعة متاحة`
            : `${gihazProducts.length} pieces available`}
        </p>
      </div>

      {gihazProducts.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] px-6 py-12 text-center shadow-[var(--shadow-card)]">
          <h3 className="text-lg font-bold text-[var(--ink-obsidian)]">
            {isAr ? "لا توجد قطع جهاز منشورة حالياً" : "No Gihaz pieces published right now"}
          </h3>
          <p className="mt-2 text-sm text-[var(--ink-basalt)]">
            {isAr
              ? "استعرض كل المقتنيات اليدوية أو اطلب تفصيلاً خاصاً من الورش."
              : "Browse the full handmade collection or request a custom workshop commission."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/objects"
              className="khatm-btn-primary inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
            >
              {isAr ? "تصفّح المقتنيات" : "Browse Objects"}
            </Link>
            <Link
              href="/commissions"
              className="khatm-btn-secondary inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
            >
              {isAr ? "اطلب تفصيل خاص" : "Request Custom Commission"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {gihazProducts.map((product) => (
            <CraftCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
