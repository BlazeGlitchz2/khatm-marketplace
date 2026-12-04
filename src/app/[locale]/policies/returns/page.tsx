import { setRequestLocale } from "next-intl/server";

export default async function ReturnsPolicyPage({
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
        {isAr
          ? "سياسة الاسترجاع والاسترداد وحماية المشتري"
          : "Return, Refund & Buyer Protection Policy"}
      </h1>
      <p className="mt-2 text-xs text-[var(--ink-basalt)]">
        {isAr
          ? "تستند هذه السياسة إلى قانون حماية المستهلك المصري رقم 181 لسنة 2018 (المواد 17 و21 و37 و38 و40 و41) وتخضع للمراجعة القانونية النهائية قبل الإطلاق التجاري."
          : "Aligned with Egyptian Consumer Protection Law No. 181 of 2018 (Arts. 17, 21, 37, 38, 40, 41). Subject to final Egyptian legal counsel sign-off prior to live commercial launch."}
      </p>

      <div className="mt-8 space-y-6 border-t border-[var(--border-stone)] pt-6 text-base leading-relaxed text-[var(--ink-obsidian)]">
        <section>
          <h2 className="text-lg font-bold">
            {isAr ? "1. القطع الجاهزة (مهلة 14 يوماً)" : "1. Ready-Made Objects (14-Day Return Right)"}
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-basalt)]">
            {isAr
              ? "يحق للمشتري العدول واسترجاع القطع الجاهزة خلال 14 يوماً من تاريخ الاستلام بشرط بقاء القطعة بحالتها الأصلية وغير مستخدمة، ويُرد المبلغ خلال 7 أيام من استلام وفحص الطرد عبر وسيلة الدفع الأصلية أو إنستاباي لطلبات الدفع عند الاستلام."
              : "Ready-made objects may be returned within 14 days of delivery in unused original condition and packaging. Refunds issue within 7 days of return receipt and inspection via the original payment method or InstaPay for COD orders."}
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold">
            {isAr ? "2. القطع المفصلة بالطلب (استثناء المادة 41)" : "2. Bespoke & Made-to-Order Crafts (Article 41)"}
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-basalt)]">
            {isAr
              ? "القطع المصنعة خصيصاً بمقاسات أو نقوش أو ألوان مختارة من المشتري لا تخضع للاسترجاع لعدم الرغبة بعد بدء الإنتاج متى طابقت المواصفات المتفق عليها، وتظل مشمولة بالكامل بضمان العيوب وكسر الشحن."
              : "Items crafted to buyer specifications are exempt from change-of-mind returns once production starts if matching agreed specifications, while retaining full defect and transit-breakage protection."}
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold">
            {isAr ? "3. العيوب وكسر الشحن (ضمان 30 يوماً)" : "3. Defects & Transit Breakage (30-Day Guarantee)"}
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-basalt)]">
            {isAr
              ? "في حالة وصول قطعة مكسورة أو معيبة أو مخالفة للوصف، يحق للمشتري الاستبدال أو الاسترداد الكامل مجاناً خلال 30 يوماً. لتفعيل تعويض شركات الشحن (بوسطة وشيب بلو)، يرجى إرسال صور التغليف والقطعة خلال 24 ساعة من الاستلام."
              : "Broken, defective, or non-conforming objects carry a 30-day free replacement or full refund. Please submit unboxing and packaging photos within 24 hours of delivery so our operations team recovers carrier claims."}
          </p>
        </section>

        <section className="border border-[var(--accent-nile)] bg-[var(--bg-plaster)] p-4 text-sm">
          <p className="font-semibold text-[var(--accent-nile)]">
            {isAr
              ? "جهاز حماية المستهلك المصري: الخط الساخن 19588"
              : "Egyptian Consumer Protection Agency (CPA) Hotline: 19588"}
          </p>
        </section>
      </div>
    </article>
  );
}
