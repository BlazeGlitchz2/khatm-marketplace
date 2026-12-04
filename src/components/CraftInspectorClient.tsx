"use client";

import {
  useEffect,
  useRef,
  useState,
  ViewTransition,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Link } from "@/i18n/navigation";
import {
  getProductsByWorkshop,
  type CraftProduct,
  type WorkshopProfile,
} from "@/data/catalog";
import { CraftCard } from "@/components/CraftCard";
import { EGYPT_GOVERNORATES } from "@/lib/egypt-governorates";
import { useCart } from "@/components/cart/CartContext";
import { Bdi } from "@/components/Bdi";
import {
  BagIcon,
  RulerIcon,
  ShieldCheckIcon,
  TruckIcon,
  ZoomIcon,
} from "@/components/Icons";

function computeArrivalDateLabel(
  zone: "cairo" | "alexandria" | "delta_canal" | "upper_red_sea",
  leadTimeDays: number,
  locale: "ar" | "en",
): string {
  const transitDays =
    zone === "cairo" ? 2 : zone === "alexandria" ? 3 : zone === "delta_canal" ? 3 : 5;
  const totalDays = Math.max(2, leadTimeDays + transitDays);
  const target = new Date();
  target.setUTCDate(target.getUTCDate() + totalDays);

  const formatted = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(target);

  return locale === "ar" ? `يصل بحلول ${formatted}` : `Arrives by ${formatted}`;
}

export function CraftInspectorClient({
  product,
  workshop,
  locale,
}: {
  product: CraftProduct;
  workshop: WorkshopProfile;
  locale: "ar" | "en";
}) {
  const isAr = locale === "ar";
  const { addItem } = useCart();

  const firstInStock =
    product.variants.find((v) => v.inStock)?.id ?? product.variants[0]!.id;

  const [activeSlotIndex, setActiveSlotIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(firstInStock);
  const [showScaleRuler, setShowScaleRuler] = useState(false);
  const [macroZoomActive, setMacroZoomActive] = useState(false);
  const [showPriceBreakdown, setShowPriceBreakdown] = useState(false);
  const [selectedGovCode, setSelectedGovCode] = useState("cairo");
  const [justAdded, setJustAdded] = useState(false);
  const [arrivalText, setArrivalText] = useState<string | null>(null);

  const addedTimerRef = useRef<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activePhoto = product.gallery[activeSlotIndex] ?? product.gallery[0]!;
  const activeGov =
    EGYPT_GOVERNORATES.find((g) => g.code === selectedGovCode) ??
    EGYPT_GOVERNORATES[0]!;
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0]!;
  const canAddToBag = selectedVariant.inStock;
  const workshopWorks = getProductsByWorkshop(workshop.slug);
  const relatedProducts = workshopWorks
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  useEffect(() => {
    setArrivalText(
      computeArrivalDateLabel(activeGov.zone, product.leadTimeDays, locale),
    );
  }, [activeGov.zone, product.leadTimeDays, locale]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  const handleAddToBag = () => {
    if (!selectedVariant.inStock) return;
    addItem({
      slug: product.slug,
      variantId: selectedVariantId,
      quantity: 1,
    });
    setJustAdded(true);
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1800);
  };

  const applySlotState = (index: number) => {
    const slot = product.gallery[index];
    setActiveSlotIndex(index);
    if (slot?.slot === "in_scale") setShowScaleRuler(true);
    if (slot?.slot === "macro") setMacroZoomActive(true);
    if (slot?.slot === "hero" || slot?.slot === "workshop") {
      setMacroZoomActive(false);
    }
  };

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const lastIndex = product.gallery.length - 1;
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = isAr ? index - 1 : index + 1;
    } else if (event.key === "ArrowLeft") {
      nextIndex = isAr ? index + 1 : index - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = lastIndex;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const clamped =
      nextIndex < 0 ? lastIndex : nextIndex > lastIndex ? 0 : nextIndex;
    applySlotState(clamped);
    tabRefs.current[clamped]?.focus();
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 pb-28 sm:px-6 lg:px-8 lg:pb-12">
      <nav aria-label={isAr ? "مسار التنقل" : "Breadcrumb"} className="mb-4">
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
              href="/objects"
              className="inline-flex min-h-[44px] items-center rounded-full px-2 hover:bg-[var(--bg-sand)] hover:text-[var(--ink-obsidian)]"
            >
              {isAr ? "المقتنيات" : "Objects"}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li
            aria-current="page"
            className="max-w-[55vw] truncate px-2 font-semibold text-[var(--ink-obsidian)] sm:max-w-md"
          >
            {isAr ? product.titleAr : product.titleEn}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* 4-Slot Craft Inspector Gallery (rounded-3xl container) */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-linen)] shadow-[var(--shadow-card)]">
            <ViewTransition name={activeSlotIndex === 0 ? `craft-hero-${product.id}` : undefined}>
              <div
                id="craft-gallery-panel"
                role="tabpanel"
                aria-labelledby={`craft-gallery-tab-${activeSlotIndex}`}
                className="relative aspect-[4/5] w-full overflow-hidden"
              >
                <img
                  src={activePhoto.src}
                  alt={isAr ? activePhoto.altAr : activePhoto.altEn}
                  width={960}
                  height={1200}
                  fetchPriority="high"
                  className={`h-full w-full object-cover transition-transform duration-300 motion-reduce:transition-none ${
                    macroZoomActive ? "scale-[2.2]" : "scale-100"
                  }`}
                />

                {showScaleRuler ? (
                  <div
                    className="pointer-events-none absolute inset-x-4 bottom-4 rounded-2xl border border-[var(--ink-obsidian)] bg-[var(--bg-plaster)]/95 px-4 py-3 text-[var(--ink-obsidian)] shadow-[var(--shadow-card)]"
                    aria-live="polite"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{isAr ? "الأبعاد الفعلية للقطعة" : "Actual Dimensions"}</span>
                      <span className="price-tabular">
                        <Bdi>{isAr ? product.dimensionsCm : `${product.widthCm} × ${product.heightCm} cm`}</Bdi>
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-1 border-t border-[var(--ink-obsidian)] pt-1.5 text-xs font-medium">
                      <span className="h-2 w-px bg-[var(--ink-obsidian)]" />
                      <span className="flex-1 border-b border-dashed border-[var(--ink-obsidian)]" />
                      <span className="price-tabular px-1">
                        <Bdi>{product.widthCm} cm × {product.heightCm} cm</Bdi>
                      </span>
                      <span className="flex-1 border-b border-dashed border-[var(--ink-obsidian)]" />
                      <span className="h-2 w-px bg-[var(--ink-obsidian)]" />
                    </div>
                  </div>
                ) : null}
              </div>
            </ViewTransition>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={isAr ? "صور الفحص" : "Gallery slots"}>
              {product.gallery.map((slot, index) => {
                const active = index === activeSlotIndex;
                return (
                  <button
                    key={slot.slot}
                    ref={(element) => {
                      tabRefs.current[index] = element;
                    }}
                    id={`craft-gallery-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="craft-gallery-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => applySlotState(index)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={`min-h-[44px] rounded-full border px-4 text-xs font-semibold ${
                      active
                        ? "border-[var(--ink-obsidian)] bg-[var(--ink-obsidian)] text-[var(--bg-plaster)]"
                        : "border-[var(--border-control)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                    }`}
                  >
                    {isAr ? slot.labelAr : slot.labelEn}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={showScaleRuler}
                onClick={() => setShowScaleRuler((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium ${
                  showScaleRuler
                    ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[var(--bg-plaster)]"
                    : "border-[var(--border-control)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)]"
                }`}
              >
                <RulerIcon size={15} />
                <span>{isAr ? "مسطرة المقاس (سم)" : "Scale Ruler (cm)"}</span>
              </button>
              <button
                type="button"
                aria-pressed={macroZoomActive}
                onClick={() => setMacroZoomActive((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium ${
                  macroZoomActive
                    ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[var(--bg-plaster)]"
                    : "border-[var(--border-control)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)]"
                }`}
              >
                <ZoomIcon size={15} />
                <span>{isAr ? "تكبير الملمس 2.2x" : "2.2x Texture Loupe"}</span>
              </button>
            </div>
          </div>

          <div className="mt-8 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-base font-semibold text-[var(--ink-obsidian)]">
              {isAr ? "صور فتح الطرود من المشترين" : "Verified Buyer Unboxing Photos"}
            </h2>
            <p className="mt-2 text-sm text-[var(--ink-basalt)]">
              {isAr
                ? "لا توجد صور فتح طرد موثقة لهذه القطعة بعد. بعد الاستلام من بوسطة، يمكن للمشتري رفع صورة خلال 24 ساعة لتوثيق سلامة التغليف."
                : "No verified buyer unboxing photos yet. After Bosta delivery, buyers can upload unboxing photos within 24 hours."}
            </p>
          </div>
        </div>

        {/* Buy Box (rounded-[20px]) */}
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain">
          <div className="rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={`/workshops/${workshop.slug}`}
                className="text-sm font-semibold text-[var(--accent-nile)] underline underline-offset-4"
              >
                {isAr ? workshop.nameAr : workshop.nameEn}
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-nile)] px-3 py-1 text-xs font-semibold text-[var(--bg-plaster)]">
                <ShieldCheckIcon size={14} />
                <span>{isAr ? "خَتم الورشة الموثقة" : "Verified Khatm Seal"}</span>
              </span>
            </div>

            <h1
              className="mt-3 text-2xl font-bold leading-snug text-[var(--ink-obsidian)] sm:text-3xl"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {isAr ? product.titleAr : product.titleEn}
            </h1>

            <p className="mt-1 text-xs text-[var(--ink-basalt)]">
              {isAr ? "رمز القطعة:" : "SKU:"} <Bdi>{product.sku}</Bdi> ·{" "}
              {isAr ? product.originAr : product.originEn} ·{" "}
              <Bdi>{isAr ? product.dimensionsCm : `${product.widthCm} × ${product.heightCm} cm`}</Bdi>
            </p>

            <div className="mt-5 border-y border-[var(--border-stone)] py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <span className="price-tabular text-3xl font-bold text-[var(--ink-obsidian)]">
                    <Bdi>{product.pricing.frontPriceEgp.toLocaleString("en-US")}</Bdi>{" "}
                    {isAr ? "ج.م" : "EGP"}
                  </span>
                  <p className="mt-1 text-xs text-[var(--ink-basalt)]">
                    {isAr
                      ? "السعر الشامل: يتضمن حماية الكسر وعمولة الورشة دون إضافات مفاجئة."
                      : "All-In Protected Price: includes transit protection and commission."}
                  </p>
                </div>

                <button
                  type="button"
                  aria-expanded={showPriceBreakdown}
                  aria-controls="price-breakdown"
                  onClick={() => setShowPriceBreakdown((v) => !v)}
                  className="min-h-[44px] rounded-full border border-[var(--border-control)] px-4 text-xs font-semibold text-[var(--accent-nile)] hover:bg-[var(--bg-sand)]"
                >
                  {isAr ? "تفصيل السعر الشامل" : "Price Breakdown"}
                </button>
              </div>

              {showPriceBreakdown ? (
                <dl
                  id="price-breakdown"
                  className="mt-4 space-y-2 border-t border-[var(--border-stone)] pt-3 text-sm"
                >
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-basalt)]">
                      {isAr ? "صافي ربح الورشة" : "Workshop Net Payout"}
                    </dt>
                    <dd className="price-tabular font-semibold">
                      <Bdi>{product.pricing.sellerNetEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-basalt)]">
                      {isAr ? "عمولة المنصة (10%)" : "Platform Commission (10%)"}
                    </dt>
                    <dd className="price-tabular font-semibold">
                      <Bdi>{product.pricing.commissionEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--ink-basalt)]">
                      {isAr ? "صندوق حماية التغليف والاسترجاع" : "Fragile & Refund Buffer"}
                    </dt>
                    <dd className="price-tabular font-semibold">
                      <Bdi>{product.pricing.bufferEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </div>

            {/* Tactile Pill & Swatch Variant Buttons */}
            <div className="mt-5">
              <p className="text-sm font-semibold text-[var(--ink-obsidian)]">
                {isAr ? "اختر اللون أو الإصدار" : "Select Finish or Edition"}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={!variant.inStock}
                      aria-pressed={selected}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium ${
                        !variant.inStock
                          ? "border-[var(--border-stone)] bg-[var(--bg-linen)] text-[var(--ink-basalt)] line-through opacity-75"
                          : selected
                            ? "border-[var(--accent-fustat)] bg-[var(--accent-fustat)] text-[var(--bg-plaster)]"
                            : "border-[var(--border-control-strong)] bg-[var(--bg-limestone)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-[#FFFFFF]/60"
                        style={{ backgroundColor: variant.swatchHex }}
                      />
                      <span>{isAr ? variant.labelAr : variant.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Egypt Governorate Shipping + Calculated Exact Arrival Date */}
            <div className="mt-5 border-t border-[var(--border-stone)] pt-4">
              <label
                htmlFor="pdp-gov-select"
                className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-obsidian)]"
              >
                <TruckIcon size={15} className="text-[var(--accent-nile)]" />
                <span>
                  {isAr ? "تقدير شحن بوسطة إلى محافظتك" : "Live Bosta Shipping to Your Governorate"}
                </span>
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <select
                  id="pdp-gov-select"
                  value={selectedGovCode}
                  onChange={(e) => setSelectedGovCode(e.target.value)}
                  className="min-h-[44px] rounded-full border border-[var(--border-control)] bg-[var(--bg-plaster)] px-3.5 text-sm text-[var(--ink-obsidian)]"
                >
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <option key={gov.code} value={gov.code}>
                      {isAr ? gov.nameAr : gov.nameEn}
                    </option>
                  ))}
                </select>
                <div className="text-sm">
                  <span className="price-tabular font-bold text-[var(--ink-obsidian)]">
                    <Bdi>{activeGov.shippingEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                  </span>
                  <span className="ms-2 text-xs font-medium text-[var(--status-olive)]">
                    {arrivalText ? `${arrivalText} ` : ""}
                    {`(${isAr ? activeGov.etaAr : activeGov.etaEn})`}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <button
                type="button"
                disabled={!canAddToBag}
                onClick={handleAddToBag}
                className="khatm-btn-primary inline-flex min-h-[52px] w-full items-center justify-center gap-2 px-6 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                <BagIcon size={18} />
                <span>
                  {!canAddToBag
                    ? isAr
                      ? "غير متوفر حالياً"
                      : "Currently Out of Stock"
                    : justAdded
                      ? isAr
                        ? "تمت الإضافة إلى الحقيبة"
                        : "Added to Bag"
                      : isAr
                        ? "أضف إلى الحقيبة"
                        : "Add to Bag"}
                </span>
              </button>
              <p className="sr-only" role="status" aria-live="polite">
                {justAdded
                  ? isAr
                    ? "تمت إضافة القطعة إلى الحقيبة"
                    : "Item added to bag"
                  : ""}
              </p>
            </div>

            <div className="mt-6 space-y-4 border-t border-[var(--border-stone)] pt-5 text-sm leading-relaxed text-[var(--ink-basalt)]">
              <div>
                <h2 className="font-semibold text-[var(--ink-obsidian)]">
                  {isAr ? "الخامة وأسلوب الصنع" : "Material & Technique"}
                </h2>
                <p className="mt-1">
                  {isAr ? product.materialAndTechniqueAr : product.materialAndTechniqueEn}
                </p>
              </div>
              <div>
                <h2 className="font-semibold text-[var(--ink-obsidian)]">
                  {isAr ? "العناية بالقطعة" : "Care Instructions"}
                </h2>
                <p className="mt-1">{isAr ? product.careAr : product.careEn}</p>
              </div>
            </div>

            <div className="mt-6 border-t border-[var(--border-stone)] pt-4 text-xs leading-relaxed text-[var(--ink-obsidian)]">
              <p className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-nile)]">
                <ShieldCheckIcon size={15} />
                <span>
                  {isAr
                    ? "حقوق المشتري وفق قانون حماية المستهلك 181 لسنة 2018"
                    : "Consumer Protection Law No. 181/2018 Rights"}
                </span>
              </p>
              <p className="mt-1.5 text-[var(--ink-basalt)]">
                {product.isBespoke
                  ? isAr
                    ? "قطعة تُصنع خصيصاً بالمقاس أو المواصفات (المادة 41): غير خاضعة للاسترجاع بعد بدء التنفيذ متى طابقت المواصفات المتفق عليها، وتظل مشمولة بضمان العيوب لمدة 30 يوماً."
                    : "Bespoke / custom object (Article 41): exempt from change-of-mind returns once production starts if matching agreed specs; 30-day defect guarantee applies in full."
                  : isAr
                    ? "قطعة جاهزة: يحق الاسترجاع خلال 14 يوماً من الاستلام بحالتها الأصلية، ويُرد المبلغ خلال 7 أيام. العيوب أو كسر الشحن مشمولة بالاستبدال المجاني خلال 30 يوماً (مع صور فتح الطرد خلال 24 ساعة)."
                    : "Ready-made object: 14-day withdrawal from delivery in original condition with 7-day refund after inspection. Transit breakage or defects carry 30-day free replacement (submit unboxing photos within 24 hours)."}
              </p>
              <p className="mt-2 font-semibold">
                {isAr
                  ? "الخط الساخن لجهاز حماية المستهلك: 19588"
                  : "Egypt CPA Hotline: 19588"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 ? (
        <section className="mt-12 border-t border-[var(--border-stone)] pt-8">
          <div className="flex flex-col justify-between gap-4 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <img
                src={workshop.avatarImage}
                alt={isAr ? workshop.nameAr : workshop.nameEn}
                width={52}
                height={52}
                className="h-13 w-13 shrink-0 rounded-full border border-[var(--border-stone)] object-cover"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-[var(--ink-obsidian)] sm:text-xl">
                    {isAr
                      ? `المزيد من ${workshop.nameAr}`
                      : `More from ${workshop.nameEn}`}
                  </h2>
                  {workshop.isVerifiedSeal ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-nile)] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF]">
                      <ShieldCheckIcon size={12} />
                      <span>{isAr ? "ورشة موثقة" : "Verified Studio"}</span>
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs text-[var(--ink-basalt)] sm:text-sm">
                  {isAr ? workshop.locationAr : workshop.locationEn} ·{" "}
                  {isAr ? workshop.craftSchoolAr : workshop.craftSchoolEn}
                </p>
              </div>
            </div>

            <Link
              href={`/workshops/${workshop.slug}`}
              className="khatm-btn-secondary inline-flex min-h-[44px] shrink-0 items-center justify-center px-5 text-xs font-semibold"
            >
              {isAr
                ? `عرض كل القطع (${workshopWorks.length})`
                : `View All Pieces (${workshopWorks.length})`}
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <CraftCard key={item.id} product={item} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}

      {/* Mobile Thumb-Zone Sticky Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-stone)] bg-[var(--bg-plaster)] px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[var(--ink-basalt)]">
              {isAr ? "السعر الشامل" : "All-In Price"}
            </p>
            <p className="price-tabular text-base font-bold text-[var(--ink-obsidian)]">
              <Bdi>{product.pricing.frontPriceEgp.toLocaleString("en-US")}</Bdi>{" "}
              {isAr ? "ج.م" : "EGP"}
            </p>
          </div>
          <button
            type="button"
            disabled={!canAddToBag}
            onClick={handleAddToBag}
            className="khatm-btn-primary min-h-[48px] flex-1 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {!canAddToBag
              ? isAr
                ? "غير متوفر"
                : "Out of Stock"
              : justAdded
                ? isAr
                  ? "تمت الإضافة"
                  : "Added"
                : isAr
                  ? "أضف إلى الحقيبة"
                  : "Add to Bag"}
          </button>
        </div>
      </div>
    </div>
  );
}
