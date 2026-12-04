"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { CraftProduct } from "@/data/catalog";
import { useCart } from "@/components/cart/CartContext";
import { Bdi } from "@/components/Bdi";
import {
  BagIcon,
  CloseIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

export function QuickViewModal({
  product,
  open,
  onClose,
  locale,
}: {
  product: CraftProduct;
  open: boolean;
  onClose: () => void;
  locale: "ar" | "en";
}) {
  const isAr = locale === "ar";
  const { items, addItem, updateQuantity } = useCart();

  const firstInStock =
    product.variants.find((v) => v.inStock)?.id ?? product.variants[0]!.id;
  const [selectedVariantId, setSelectedVariantId] = useState(firstInStock);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const suppressFocusRestoreRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    suppressFocusRestoreRef.current = false;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const body = document.body;
    const root = document.documentElement;
    const previousOverflow = body.style.overflow;
    const previousRootOverflow = root.style.overflow;
    const previousPaddingInlineEnd = body.style.paddingInlineEnd;
    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    if (scrollbarGap > 0) {
      body.style.paddingInlineEnd = `${scrollbarGap}px`;
    }

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const root = dialogRef.current;
      if (!root) return;

      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !root.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !root.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      root.style.overflow = previousRootOverflow;
      body.style.paddingInlineEnd = previousPaddingInlineEnd;
      if (!suppressFocusRestoreRef.current && previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  const activePhoto = product.gallery[activeImageIdx] ?? product.gallery[0]!;
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0]!;
  const canAddToBag = selectedVariant.inStock;
  const cartEntry = items.find(
    (i) => i.slug === product.slug && i.variantId === selectedVariantId,
  );
  const titleId = `quick-view-title-${product.id}`;
  const descriptionId = `quick-view-description-${product.id}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#181614]/55 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="grid max-h-[92dvh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-t-3xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-card-hover)] sm:rounded-3xl sm:pb-0 md:grid-cols-12"
      >
        {/* Media Side */}
        <div className="bg-[var(--bg-sand)] p-4 md:col-span-6">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[var(--bg-linen)]">
            <img
              src={activePhoto.src}
              alt={isAr ? activePhoto.altAr : activePhoto.altEn}
              width={640}
              height={800}
              className="h-full w-full object-cover"
            />
          </div>
          <div
            role="group"
            aria-label={isAr ? "صور القطعة" : "Product images"}
            className="mt-3 flex flex-wrap gap-2"
          >
            {product.gallery.map((slot, idx) => {
              const active = idx === activeImageIdx;
              const label = isAr ? slot.labelAr : slot.labelEn;
              return (
                <button
                  key={slot.slot}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-pressed={active}
                  aria-label={`${label} (${idx + 1}/${product.gallery.length})`}
                  className={`relative h-16 w-16 overflow-hidden rounded-xl border-2 ${
                    active
                      ? "border-[var(--ink-obsidian)]"
                      : "border-[var(--border-stone)] hover:border-[var(--border-control)]"
                  }`}
                >
                  <img
                    src={slot.src}
                    alt=""
                    width={64}
                    height={64}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Details Side */}
        <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-nile)]">
                <MapPinIcon size={14} />
                <span>{isAr ? product.originAr : product.originEn}</span>
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={isAr ? "إغلاق المعاينة" : "Close quick view"}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-control)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <h2
              id={titleId}
              className="mt-2 text-xl font-bold leading-snug text-[var(--ink-obsidian)]"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {isAr ? product.titleAr : product.titleEn}
            </h2>

            <p
              id={descriptionId}
              className="mt-2 text-sm leading-relaxed text-[var(--ink-basalt)]"
            >
              {isAr ? product.shortDescAr : product.shortDescEn}
            </p>

            <p className="mt-2 text-xs text-[var(--ink-basalt)]">
              <Bdi>{isAr ? product.dimensionsCm : `${product.widthCm} × ${product.heightCm} cm`}</Bdi>
            </p>

            <div className="mt-4 border-y border-[var(--border-stone)] py-3">
              <p className="price-tabular text-2xl font-bold text-[var(--ink-obsidian)]">
                <Bdi>{product.pricing.frontPriceEgp.toLocaleString("en-US")}</Bdi>{" "}
                <span className="text-sm font-semibold">{isAr ? "ج.م" : "EGP"}</span>
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--accent-nile)]">
                <ShieldCheckIcon size={14} />
                <span>
                  {isAr
                    ? "شامل عمولة المنصة وحماية الكسر والاسترجاع"
                    : "All-In Protected Price (no hidden checkout fees)"}
                </span>
              </p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold text-[var(--ink-obsidian)]">
                {isAr ? "اختر اللون أو الإصدار" : "Select Finish"}
              </p>
              <div
                role="group"
                aria-label={isAr ? "الخيارات المتاحة" : "Available finishes"}
                className="mt-2 flex flex-wrap gap-2"
              >
                {product.variants.map((v) => {
                  const selected = v.id === selectedVariantId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={!v.inStock}
                      aria-pressed={selected}
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3 text-xs font-semibold ${
                        !v.inStock
                          ? "border-[var(--border-stone)] bg-[var(--bg-linen)] text-[var(--ink-basalt)] line-through opacity-70"
                          : selected
                            ? "border-[var(--accent-fustat)] bg-[var(--accent-fustat)] text-[var(--bg-plaster)]"
                            : "border-[var(--border-control)] bg-[var(--bg-limestone)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-[#FFFFFF]/60"
                        style={{ backgroundColor: v.swatchHex }}
                      />
                      <span>{isAr ? v.labelAr : v.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            {cartEntry ? (
              <div className="flex min-h-[48px] items-center justify-between rounded-full border border-[var(--accent-fustat)] bg-[var(--bg-sand)] px-4">
                <button
                  type="button"
                  aria-label={isAr ? "إنقاص الكمية" : "Decrease quantity"}
                  onClick={() =>
                    updateQuantity(product.slug, selectedVariantId, cartEntry.quantity - 1)
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-base font-bold"
                >
                  -
                </button>
                <span className="price-tabular text-sm font-bold" aria-live="polite">
                  {isAr ? `في الحقيبة: ${cartEntry.quantity}` : `In Bag: ${cartEntry.quantity}`}
                </span>
                <button
                  type="button"
                  aria-label={isAr ? "زيادة الكمية" : "Increase quantity"}
                  onClick={() =>
                    updateQuantity(product.slug, selectedVariantId, cartEntry.quantity + 1)
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-base font-bold"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!canAddToBag}
                onClick={() => {
                  suppressFocusRestoreRef.current = true;
                  addItem({
                    slug: product.slug,
                    variantId: selectedVariantId,
                    quantity: 1,
                  });
                  onClose();
                }}
                className="khatm-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                <BagIcon size={17} />
                <span>
                  {canAddToBag
                    ? isAr
                      ? "أضف إلى الحقيبة"
                      : "Add to Bag"
                    : isAr
                      ? "غير متوفر حالياً"
                      : "Currently Out of Stock"}
                </span>
              </button>
            )}

            <Link
              href={`/objects/${product.slug}`}
              onClick={onClose}
              className="khatm-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center px-5 text-xs font-semibold"
            >
              {isAr ? "فتح صفحة الفحص الكاملة (مسطرة وتكبير)" : "Open Full Craft Inspector (Scale & Loupe)"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
