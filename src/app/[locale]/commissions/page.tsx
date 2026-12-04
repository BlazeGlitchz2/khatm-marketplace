import { setRequestLocale } from "next-intl/server";
import { PRODUCTS } from "@/data/catalog";
import { CraftCard } from "@/components/CraftCard";
import { Link } from "@/i18n/navigation";

export default async function CommissionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  setRequestLocale(locale);

  const bespokeProducts = PRODUCTS.filter((p) => p.isBespoke);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[var(--border-stone)] pb-6">
        <h1
          className="text-3xl font-bold text-[var(--ink-obsidian)] sm:text-4xl"
          style={{
            fontFamily: isAr
              ? "var(--font-display-ar), serif"
              : "var(--font-display-en), serif",
          }}
        >
          {isAr ? "تفصيل خاص حسب الطلب" : "Bespoke & Made-to-Order Commissions"}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--ink-basalt)]">
          {isAr
            ? "قطع تُصنع مخصوصة بالمقاس واللون المختارين. تخضع لمقدم 20% وإقرار المادة 41 من قانون حماية المستهلك 181/2018 مع شمول ضمان العيوب 30 يوماً."
            : "Crafted to your chosen dimensions and finish. Requires a 20% deposit and Article 41 acknowledgement, with full 30-day defect protection."}
        </p>
      </div>

      <ol className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <li className="rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5">
          <p className="text-xs font-semibold text-[var(--accent-nile)]">
            {isAr ? "الخطوة 1" : "Step 1"}
          </p>
          <h2 className="mt-1 text-base font-bold text-[var(--ink-obsidian)]">
            {isAr ? "اختر القطعة أو المقاس" : "Choose a piece or size"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-basalt)]">
            {isAr
              ? "ابدأ من قطعة تفصيل منشورة أو تواصل مع الورشة بمقاسك وخامتك."
              : "Start from a published bespoke piece or send the workshop your size and material."}
          </p>
        </li>
        <li className="rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5">
          <p className="text-xs font-semibold text-[var(--accent-nile)]">
            {isAr ? "الخطوة 2" : "Step 2"}
          </p>
          <h2 className="mt-1 text-base font-bold text-[var(--ink-obsidian)]">
            {isAr ? "اتفق على المواصفات والمقدم" : "Agree specs and deposit"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-basalt)]">
            {isAr
              ? "يُثبّت المقاس والخامة والمدة، ويُطلب مقدم 20% قبل بدء التنفيذ."
              : "Size, material, and lead time are fixed, with a 20% deposit before work begins."}
          </p>
        </li>
        <li className="rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5">
          <p className="text-xs font-semibold text-[var(--accent-nile)]">
            {isAr ? "الخطوة 3" : "Step 3"}
          </p>
          <h2 className="mt-1 text-base font-bold text-[var(--ink-obsidian)]">
            {isAr ? "التنفيذ والشحن المحمي" : "Crafting and protected delivery"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-basalt)]">
            {isAr
              ? "تغليف مزدوج للقطع الهشة، وتتبع بوسطة، وضمان عيوب 30 يوماً."
              : "Double-box packing for fragile work, Bosta tracking, and a 30-day defect guarantee."}
          </p>
        </li>
      </ol>

      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-stone)] pb-3">
        <h2 className="text-2xl font-bold text-[var(--ink-obsidian)]">
          {isAr ? "قطع التفصيل المتاحة" : "Available Bespoke Pieces"}
        </h2>
        <p className="text-sm font-semibold text-[var(--ink-basalt)]">
          {isAr
            ? `${bespokeProducts.length} قطعة`
            : `${bespokeProducts.length} pieces`}
        </p>
      </div>

      {bespokeProducts.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] px-6 py-12 text-center shadow-[var(--shadow-card)]">
          <h3 className="text-lg font-bold text-[var(--ink-obsidian)]">
            {isAr ? "لا توجد قطع تفصيل منشورة حالياً" : "No bespoke pieces published right now"}
          </h3>
          <p className="mt-2 text-sm text-[var(--ink-basalt)]">
            {isAr
              ? "يمكنك استعراض القطع الجاهزة أو التعرف على الورش المتاحة للتفصيل."
              : "Browse ready-made pieces or meet the workshops that take custom work."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/objects"
              className="khatm-btn-primary inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
            >
              {isAr ? "تصفّح المقتنيات" : "Browse Objects"}
            </Link>
            <Link
              href="/workshops"
              className="khatm-btn-secondary inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
            >
              {isAr ? "استعرض الورش" : "Meet the Workshops"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {bespokeProducts.map((product) => (
            <CraftCard key={product.id} product={product} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
