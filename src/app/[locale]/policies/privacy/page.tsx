import { setRequestLocale } from "next-intl/server";

export default async function PrivacyPolicyPage({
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
          ? "سياسة الخصوصية وحماية البيانات الشخصية"
          : "Privacy & Cross-Border Data Protection Policy"}
      </h1>
      <p className="mt-2 text-xs text-[var(--ink-basalt)]">
        {isAr
          ? "وفق قانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020 ولائحته التنفيذية رقم 816 لسنة 2025 وقانون مكافحة جرائم تقنية المعلومات رقم 175 لسنة 2018."
          : "Aligned with Egyptian Personal Data Protection Law No. 151 of 2020, Executive Regulations Decree No. 816/2025, and Cybercrime Law No. 175 of 2018."}
      </p>

      <div className="mt-8 space-y-6 border-t border-[var(--border-stone)] pt-6 text-sm leading-relaxed text-[var(--ink-basalt)]">
        <section>
          <h2 className="text-base font-bold text-[var(--ink-obsidian)]">
            {isAr ? "1. مسؤول حماية البيانات (DPO)" : "1. Registered Data Protection Officer (DPO)"}
          </h2>
          <p className="mt-1.5">
            {isAr
              ? "مسؤول حماية البيانات المعتمد: [قيد القيد لدى مركز حماية البيانات الشخصية PDPC] · البريد الإلكتروني المخصص: privacy@khatm.eg"
              : "Accredited DPO: [Pending PDPC Registration] · Dedicated contact: privacy@khatm.eg"}
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--ink-obsidian)]">
            {isAr ? "2. معالجة البيانات ونقلها عبر الحدود" : "2. Foreign Cloud Storage & Cross-Border Disclosure"}
          </h2>
          <p className="mt-1.5">
            {isAr
              ? "تُستضاف قاعدة البيانات الأساسية (Neon Serverless Postgres) في فرانكفورت، ألمانيا (الاتحاد الأوروبي aws-eu-central-1)، وتُمرر طلبات الصور والوسائط عبر شبكة Cloudflare، بينما تُجرد بيانات الحرفيين من أي بيانات تعريفية شخصية قبل استشارات التقييم بالذكاء الاصطناعي."
              : "Primary relational records are hosted in Frankfurt, Germany (AWS Europe aws-eu-central-1 via Neon Postgres). Media flows through Cloudflare R2, and all PII is stripped before any Gemini valuation call."}
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-[var(--ink-obsidian)]">
            {isAr ? "3. مدد الاحتفاظ وحقوق الوصول والمحو" : "3. Retention Schedules & Subject Rights"}
          </h2>
          <p className="mt-1.5">
            {isAr
              ? "تُحفظ سجلات الموافقة التسويقية لمدة لا تقل عن 3 سنوات من آخر رسالة، وتُحفظ سجلات الأمان والدفع وفق المادة 2 من القانون 175/2018 لمدة لا تقل عن 180 يوماً. يمكنك طلب نسخة من بياناتك أو تصحيحها أو محوها عبر privacy@khatm.eg."
              : "Marketing consent logs are retained for at least 3 years from the last message; security and transaction logs are retained append-only for at least 180 days per Law 175/2018 Art. 2. Request access, correction, or erasure via privacy@khatm.eg."}
          </p>
        </section>
      </div>
    </article>
  );
}
