import { setRequestLocale } from "next-intl/server";

export default async function ArtisanAgreementPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  setRequestLocale(locale);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1
        className="text-3xl font-bold text-[var(--ink-obsidian)]"
        style={{
          fontFamily: isAr
            ? "var(--font-display-ar), serif"
            : "var(--font-display-en), serif",
        }}
      >
        {isAr ? "اتفاقية الحرفي والبائع" : "Artisan Seller Agreement"}
      </h1>
      <p className="mt-2 text-xs text-[var(--ink-basalt)]">
        {isAr
          ? "تحكم العلاقة بين منصة خَتم والورش المصرية المشاركة وفق القانون التجاري وقانون حماية الملكية الفكرية رقم 82 لسنة 2002."
          : "Governs participating Egyptian workshops under Egyptian commercial law and IP Law No. 82 of 2002."}
      </p>

      <div className="mt-8 space-y-6 border-t border-[var(--border-stone)] pt-6 text-sm leading-relaxed text-[var(--ink-basalt)]">
        <section>
          <h2 className="text-base font-bold text-[var(--ink-obsidian)]">
            {isAr ? "1. حظر إعادة البيع والمنتجات المستوردة" : "1. Handmade Provenance Guarantee"}
          </h2>
          <p className="mt-1.5">
            {isAr
              ? "يُحظر تماماً عرض أي سلع مصنّعة آلياً بالجملة أو مستوردة. تلتزم كل ورشة بتقديم صورة توثيقية من داخل مكان الصنع قبل التفعيل."
              : "Mass-produced imports and dropshipped goods are strictly prohibited. Every workshop provides in-studio process verification prior to listing."}
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--ink-obsidian)]">
            {isAr ? "2. العمولة والتسوية المالية عبر Paymob" : "2. Transparent 10% Commission & 14-Day Settlement Hold"}
          </h2>
          <p className="mt-1.5">
            {isAr
              ? "تحصل الورشة على صافي ربحها المعلن دون استقطاع خفي، وتُضاف عمولة 10% وصندوق حماية الكسر إلى سعر الواجهة. تُصرف المستحقات عبر قنوات باي موب المرخصة (المحفظة، الحساب البنكي، أو البريد المصري) بعد انقضاء مهلة الـ 14 يوماً من التسليم."
              : "Workshops receive their exact declared net payout. Payouts settle via CBE-licensed Paymob Payouts (mobile wallet, instant bank, or Egypt Post) following the 14-day statutory withdrawal window."}
          </p>
        </section>
      </div>
    </article>
  );
}
