"use client";

import { useState } from "react";
import { computeAllInProtectedPrice } from "@/lib/pricing";
import { Bdi } from "@/components/Bdi";

interface SanitizedPhotoState {
  slotLabelAr: string;
  slotLabelEn: string;
  status: "empty" | "uploading" | "ready" | "error";
  previewUrl?: string;
  message?: string;
}

interface AppraisalResponse {
  appraisalSource: string;
  lowSellerNetEgp: number;
  recommendedSellerNetEgp: number;
  premiumSellerNetEgp: number;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  reasoningAr: string;
  reasoningEn: string;
  promptInjectionDetected: boolean;
}

export function StudioClient({ locale }: { locale: "ar" | "en" }) {
  const isAr = locale === "ar";

  const [photos, setPhotos] = useState<SanitizedPhotoState[]>([
    { slotLabelAr: "1. صورة كاملة في ضوء النهار", slotLabelEn: "1. Daylight Hero", status: "empty" },
    { slotLabelAr: "2. في اليد لتوضيح المقاس", slotLabelEn: "2. Hold in Hand for Scale", status: "empty" },
    { slotLabelAr: "3. لقطة مقربة للغرزة أو الطين", slotLabelEn: "3. Macro Craft Detail", status: "empty" },
    { slotLabelAr: "4. داخل الورشة مع الأدوات", slotLabelEn: "4. In-Workshop Proof", status: "empty" },
  ]);

  const [categorySlug, setCategorySlug] = useState("ceramics-pottery");
  const [materialCostEgp, setMaterialCostEgp] = useState(180);
  const [laborHours, setLaborHours] = useState(6);
  const [craftNotes, setCraftNotes] = useState("");
  const [isBespoke, setIsBespoke] = useState(false);

  const [appraising, setAppraising] = useState(false);
  const [appraisal, setAppraisal] = useState<AppraisalResponse | null>(null);
  const [appraisalError, setAppraisalError] = useState<string | null>(null);
  const [sellerNetEgp, setSellerNetEgp] = useState(850);
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const livePricing = computeAllInProtectedPrice(Math.max(100, sellerNetEgp));

  const handlePhotoUpload = async (slotIndex: number, file: File | undefined) => {
    if (!file) return;
    setPhotos((prev) =>
      prev.map((p, i) =>
        i === slotIndex
          ? {
              ...p,
              status: "uploading",
              message: isAr
                ? "جارٍ نزع بيانات الموقع وضغط الصورة..."
                : "Stripping metadata and compressing...",
            }
          : p,
      ),
    );

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/uploads/sanitize", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        setPhotos((prev) =>
          prev.map((p, i) =>
            i === slotIndex
              ? {
                  ...p,
                  status: "error",
                  message:
                    data?.error ??
                    (isAr ? "تعذر رفع الصورة. حاول مرة أخرى." : "Upload failed. Try again."),
                }
              : p,
          ),
        );
        return;
      }

      setPhotos((prev) =>
        prev.map((p, i) =>
          i === slotIndex
            ? {
                ...p,
                status: "ready",
                previewUrl: data.previewDataUrl,
                message: isAr
                  ? `تم نزع بيانات الموقع (WebP ${Math.round(data.bytes / 1024)} KB)`
                  : `EXIF stripped (WebP ${Math.round(data.bytes / 1024)} KB)`,
              }
            : p,
        ),
      );
    } catch {
      setPhotos((prev) =>
        prev.map((p, i) =>
          i === slotIndex ? { ...p, status: "error", message: "Network error" } : p,
        ),
      );
    }
  };

  const handleRunAppraisal = async () => {
    setAppraising(true);
    setSubmittedNotice(false);
    setAppraisalError(null);
    try {
      const res = await fetch("/api/studio/appraise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug,
          craftNotes,
          materialCostEgp,
          laborHours,
          isBespoke,
          photoCount: 4,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setAppraisal(data);
        setSellerNetEgp(data.recommendedSellerNetEgp);
        setTitleAr(data.titleAr);
        setTitleEn(data.titleEn);
      } else {
        setAppraisalError(
          data?.error ??
            (isAr
              ? "تعذر حساب التقدير الآن. تحقق من البيانات وحاول مرة أخرى."
              : "Could not compute the estimate. Check the inputs and try again."),
        );
      }
    } catch {
      setAppraisalError(
        isAr
          ? "تعذر الاتصال بخدمة التقدير. تحقق من الاتصال وحاول مرة أخرى."
          : "Could not reach the estimate service. Check your connection and try again.",
      );
    } finally {
      setAppraising(false);
    }
  };

  const minSlider = appraisal ? Math.max(120, Math.round(appraisal.lowSellerNetEgp * 0.8)) : 150;
  const maxSlider = appraisal ? Math.max(2500, Math.round(appraisal.premiumSellerNetEgp * 1.3)) : 6000;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-[var(--border-stone)] pb-5">
        <h1
          className="text-3xl font-bold text-[var(--ink-obsidian)] sm:text-4xl"
          style={{
            fontFamily: isAr
              ? "var(--font-display-ar), serif"
              : "var(--font-display-en), serif",
          }}
        >
          {isAr ? "مرسم الحرفي: أضف قطعتك في 3 خطوات" : "Workshop Studio: List a Piece in 3 Steps"}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--ink-basalt)]">
          {isAr
            ? "صُمم للهاتف داخل الورشة: ينظف الصور من إحداثيات GPS تلقائياً، ويقترح سعراً عادلاً بالجنيه استناداً إلى السوق المصري دون أي رسوم خفية."
            : "Built for workshop mobile use: strips GPS/EXIF automatically, calibrates an advisory EGP net payout from Egyptian comps, and shows your exact take-home math."}
        </p>
      </div>

      {/* Step 1: Guided 4-Slot Quarantine Photo Sanitizer */}
      <section className="rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:p-7">
        <h2 className="text-lg font-bold text-[var(--ink-obsidian)]">
          {isAr
            ? "1. صور الورشة الآمنة (رفض ملفات SVG ونزع بيانات GPS تلقائياً)"
            : "1. Safe Workshop Photos (SVG Blocked, EXIF/GPS Stripped)"}
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {photos.map((slot, index) => (
            <div
              key={slot.slotLabelEn}
              className="border border-[var(--border-stone)] bg-[var(--bg-limestone)] p-4"
            >
              <label
                htmlFor={`studio-photo-${index}`}
                className="block text-sm font-semibold text-[var(--ink-obsidian)]"
              >
                {isAr ? slot.slotLabelAr : slot.slotLabelEn}
              </label>

              {slot.previewUrl ? (
                <img
                  src={slot.previewUrl}
                  alt={isAr ? slot.slotLabelAr : slot.slotLabelEn}
                  width={320}
                  height={240}
                  className="mt-2 h-36 w-full object-cover"
                />
              ) : null}

              <input
                id={`studio-photo-${index}`}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                aria-describedby={slot.message ? `studio-photo-status-${index}` : undefined}
                onChange={(e) => handlePhotoUpload(index, e.target.files?.[0])}
                className="mt-3 block w-full text-xs text-[var(--ink-basalt)] file:me-3 file:min-h-[44px] file:border file:border-[var(--border-control-strong)] file:bg-[var(--bg-plaster)] file:px-3 file:text-xs file:font-semibold file:text-[var(--ink-obsidian)]"
              />

              {slot.message ? (
                <p
                  id={`studio-photo-status-${index}`}
                  role={slot.status === "error" ? "alert" : "status"}
                  className={`mt-2 text-xs font-medium ${
                    slot.status === "error"
                      ? "text-[var(--status-crimson)]"
                      : "text-[var(--status-olive)]"
                  }`}
                >
                  {slot.message}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* Step 2: Materials, Labor Hours & Craft Notes */}
      <section className="mt-6 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:p-7">
        <h2 className="text-lg font-bold text-[var(--ink-obsidian)]">
          {isAr ? "2. الخامات وساعات العمل اليدوي" : "2. Materials & Craft Hours"}
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="studio-cat" className="block text-xs font-semibold text-[var(--ink-basalt)]">
              {isAr ? "الحرفة" : "Craft Category"}
            </label>
            <select
              id="studio-cat"
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full border border-[var(--border-control)] bg-[var(--bg-limestone)] px-3 text-sm"
              style={{ borderRadius: "2px" }}
            >
              <option value="ceramics-pottery">{isAr ? "الخزف والفخار" : "Pottery & Ceramics"}</option>
              <option value="textiles-kilims">{isAr ? "المنسوجات والكليم" : "Textiles & Kilims"}</option>
              <option value="brass-copper">{isAr ? "النحاس والمعادن" : "Brass & Copper"}</option>
              <option value="leather-goods">{isAr ? "الجلود الطبيعية" : "Natural Leather"}</option>
              <option value="glass-wood">{isAr ? "الزجاج والخشب" : "Glass & Wood"}</option>
              <option value="jewelry-tally">{isAr ? "الحلي والتلي" : "Silver & Heritage Jewelry"}</option>
            </select>
          </div>

          <div>
            <label htmlFor="studio-mat" className="block text-xs font-semibold text-[var(--ink-basalt)]">
              {isAr ? "تكلفة الخامات (ج.م)" : "Materials Cost (EGP)"}
            </label>
            <input
              id="studio-mat"
              type="number"
              min={0}
              max={50000}
              value={materialCostEgp}
              onChange={(e) =>
                setMaterialCostEgp(
                  Math.min(50000, Math.max(0, Number(e.target.value) || 0)),
                )
              }
              className="mt-1.5 min-h-[48px] w-full border border-[var(--border-control)] bg-[var(--bg-limestone)] px-3 text-base"
              style={{ borderRadius: "2px" }}
            />
          </div>

          <div>
            <label htmlFor="studio-hrs" className="block text-xs font-semibold text-[var(--ink-basalt)]">
              {isAr ? "ساعات العمل اليدوي" : "Handcraft Hours"}
            </label>
            <input
              id="studio-hrs"
              type="number"
              min={1}
              max={500}
              value={laborHours}
              onChange={(e) =>
                setLaborHours(
                  Math.min(500, Math.max(1, Number(e.target.value) || 1)),
                )
              }
              className="mt-1.5 min-h-[48px] w-full border border-[var(--border-control)] bg-[var(--bg-limestone)] px-3 text-base"
              style={{ borderRadius: "2px" }}
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="studio-notes" className="block text-xs font-semibold text-[var(--ink-basalt)]">
            {isAr
              ? "ملاحظات الورشة بالمصري (الخامة، المقاس، وقت الحرق أو التطريز)"
              : "Workshop Notes (materials, firing, dimensions, technique)"}
          </label>
          <textarea
            id="studio-notes"
            rows={3}
            maxLength={1500}
            value={craftNotes}
            onChange={(e) => setCraftNotes(e.target.value)}
            placeholder={
              isAr
                ? "مثال: طين أسواني مع تزجيج كوبالت، ارتفاع 21 سم..."
                : "Example: Aswan clay glazed with cobalt, 21 cm tall..."
            }
            className="mt-1.5 w-full border border-[var(--border-control)] bg-[var(--bg-limestone)] p-3 text-base"
            style={{ borderRadius: "2px" }}
          />
        </div>

        <label className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm text-[var(--ink-obsidian)]">
          <input
            type="checkbox"
            checked={isBespoke}
            onChange={(e) => setIsBespoke(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent-fustat)]"
          />
          <span>
            {isAr
              ? "قطعة تُفصّل بالطلب (تخضع للمادة 41 ومقدم 20%)"
              : "Made to order / bespoke (Law 181/2018 Art. 41)"}
          </span>
        </label>

        <div className="mt-5">
          <button
            type="button"
            disabled={appraising}
            aria-busy={appraising}
            onClick={handleRunAppraisal}
            className="khatm-btn-primary min-h-[48px] px-6 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {appraising
              ? isAr
                ? "جاري حساب التقدير..."
                : "Computing Estimate..."
              : isAr
                ? "احسب السعر الاسترشادي وصِغ الوصف"
                : "Compute Advisory Estimate & Draft Listing"}
          </button>
        </div>

        {appraisalError ? (
          <p role="alert" className="mt-3 text-sm font-medium text-[var(--status-crimson)]">
            {appraisalError}
          </p>
        ) : null}

        {appraisal ? (
          <div className="mt-5 border border-[var(--accent-nile)] bg-[var(--bg-limestone)] p-4 text-sm">
            <p className="font-semibold text-[var(--accent-nile)]">
              {isAr ? "السعر الاسترشادي المقترح للورشة" : "Advisory Net Payout Range"} (
              <Bdi>{appraisal.appraisalSource}</Bdi>)
            </p>
            <p className="mt-1 text-xs text-[var(--ink-basalt)]">
              {isAr ? appraisal.reasoningAr : appraisal.reasoningEn}
            </p>
            <p className="price-tabular mt-2 font-semibold">
              <Bdi>{appraisal.lowSellerNetEgp}</Bdi> /{" "}
              <Bdi>{appraisal.recommendedSellerNetEgp}</Bdi> /{" "}
              <Bdi>{appraisal.premiumSellerNetEgp}</Bdi> {isAr ? "ج.م صافي" : "EGP Net"}
            </p>
          </div>
        ) : null}
      </section>

      {/* Step 3: Tactile Take-Home Price Slider + Single-Pointer Steppers (WCAG 2.5.7) */}
      <section className="mt-6 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:p-7">
        <h2 className="text-lg font-bold text-[var(--ink-obsidian)]">
          {isAr ? "3. اضبط صافي ربحك (السعر النهائي للقرار بيدك)" : "3. Take-Home Net Payout Slider"}
        </h2>

        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="net-payout-slider" className="text-sm font-semibold">
              {isAr ? "صافي ربح الورشة:" : "Your Workshop Net Payout:"}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={isAr ? "تقليل 25 ج.م" : "Decrease by 25 EGP"}
                disabled={sellerNetEgp <= 100}
                onClick={() => setSellerNetEgp((v) => Math.max(100, v - 25))}
                className="khatm-btn-secondary inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                -25
              </button>
              <span className="price-tabular min-w-[96px] text-center text-lg font-bold">
                <Bdi>{sellerNetEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
              </span>
              <button
                type="button"
                aria-label={isAr ? "زيادة 25 ج.م" : "Increase by 25 EGP"}
                disabled={sellerNetEgp >= 25000}
                onClick={() => setSellerNetEgp((v) => Math.min(25000, v + 25))}
                className="khatm-btn-secondary inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                +25
              </button>
            </div>
          </div>

          <input
            id="net-payout-slider"
            type="range"
            min={minSlider}
            max={maxSlider}
            step={10}
            value={sellerNetEgp}
            aria-valuetext={`${sellerNetEgp} ${isAr ? "ج.م" : "EGP"}`}
            onChange={(e) => setSellerNetEgp(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent-fustat)]"
          />
        </div>

        {/* Live Architectural Stacked Breakdown Bar */}
        <dl className="mt-5 grid grid-cols-2 gap-3 border border-[var(--border-stone)] bg-[var(--bg-limestone)] p-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[var(--ink-basalt)]">
              {isAr ? "صافي الورشة" : "Your Net"}
            </dt>
            <dd className="price-tabular mt-0.5 font-bold">
              <Bdi>{livePricing.sellerNetEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-basalt)]">
              {isAr ? "عمولة 10%" : "10% Commission"}
            </dt>
            <dd className="price-tabular mt-0.5 font-semibold">
              <Bdi>{livePricing.commissionEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-basalt)]">
              {isAr ? "صندوق الحماية" : "Protection Buffer"}
            </dt>
            <dd className="price-tabular mt-0.5 font-semibold">
              <Bdi>{livePricing.bufferEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--ink-basalt)]">
              {isAr ? "سعر الواجهة للمشتري" : "Front-Page Price"}
            </dt>
            <dd className="price-tabular mt-0.5 font-bold text-[var(--accent-fustat-hover)]">
              <Bdi>{livePricing.frontPriceEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
            </dd>
          </div>
        </dl>

        {titleAr || titleEn ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="draft-title-ar" className="block text-xs font-semibold">
                {isAr ? "العنوان المقترح بالعربية" : "Draft Arabic Title"}
              </label>
              <input
                id="draft-title-ar"
                type="text"
                maxLength={90}
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                className="mt-1 min-h-[44px] w-full border border-[var(--border-control)] bg-[var(--bg-limestone)] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="draft-title-en" className="block text-xs font-semibold">
                {isAr ? "العنوان المقترح بالإنجليزية" : "Draft English Title"}
              </label>
              <input
                id="draft-title-en"
                type="text"
                dir="ltr"
                maxLength={90}
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="mt-1 min-h-[44px] w-full border border-[var(--border-control)] bg-[var(--bg-limestone)] px-3 text-sm"
              />
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={!appraisal}
            onClick={() => setSubmittedNotice(true)}
            className="khatm-btn-primary min-h-[48px] px-6 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAr ? "إرسال للمراجعة والتوثيق" : "Submit for Curation Review"}
          </button>
          {!appraisal ? (
            <p className="text-xs text-[var(--ink-basalt)]">
              {isAr
                ? "احسب التقدير أولاً لتفعيل الإرسال للمراجعة."
                : "Compute an estimate first to enable submission."}
            </p>
          ) : null}
          {submittedNotice ? (
            <p className="text-sm font-medium text-[var(--status-olive)]" role="status">
              {isAr
                ? "تم حفظ المسودة للمعاينة (بيئة التأسيس التجريبية)."
                : "Draft staged for curator review (prototype environment)."}
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
