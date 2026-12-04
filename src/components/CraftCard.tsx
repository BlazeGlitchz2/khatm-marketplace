"use client";

import { useState, ViewTransition } from "react";
import { Link } from "@/i18n/navigation";
import { getWorkshopBySlug, type CraftProduct } from "@/data/catalog";
import { useCart } from "@/components/cart/CartContext";
import { useWishlist } from "@/components/wishlist/WishlistContext";
import { Bdi } from "@/components/Bdi";
import { QuickViewModal } from "@/components/QuickViewModal";
import {
  BagIcon,
  EyeIcon,
  HeartIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from "@/components/Icons";

export function CraftCard({
  product,
  locale,
}: {
  product: CraftProduct;
  locale: "ar" | "en";
}) {
  const isAr = locale === "ar";
  const transitionType = isAr ? "slide-rtl" : "slide-ltr";
  const { items, addItem, updateQuantity } = useCart();
  const { isSaved, toggleWishlist } = useWishlist();

  const firstInStock =
    product.variants.find((v) => v.inStock)?.id ?? product.variants[0]!.id;
  const [selectedVariantId, setSelectedVariantId] = useState(firstInStock);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0]!;
  const cartEntry = items.find(
    (i) => i.slug === product.slug && i.variantId === selectedVariantId,
  );
  const saved = isSaved(product.slug);
  const workshop = getWorkshopBySlug(product.workshopSlug);
  const isReady48h = !product.isBespoke && product.leadTimeDays <= 2;

  return (
    <>
      <article
        data-testid="product-card"
        data-product-id={product.id}
        aria-labelledby={`craft-title-${product.id}`}
        className="group flex flex-col"
      >
        {/* Frameless Edge-to-Edge Craft Photography */}
        <div className="relative overflow-hidden rounded-2xl bg-[var(--bg-linen)]">
          <Link
            href={`/objects/${product.slug}`}
            transitionTypes={[transitionType]}
            className="block rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[var(--accent-nile)]"
          >
            <ViewTransition name={`craft-hero-${product.id}`}>
              <div className="aspect-square w-full overflow-hidden sm:aspect-[4/5]">
                <img
                  src={product.heroImage}
                  alt={isAr ? product.titleAr : product.titleEn}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-[filter] duration-200 group-hover:brightness-[0.96] motion-reduce:transition-none"
                />
              </div>
            </ViewTransition>
          </Link>

          {/* Strictly ONE Wishlist Heart Toggle (44x44px touch target) */}
          <button
            type="button"
            onClick={() => toggleWishlist(product.slug)}
            aria-pressed={saved}
            aria-label={
              saved
                ? isAr
                  ? `إزالة ${product.titleAr} من المفضلة`
                  : `Remove ${product.titleEn} from wishlist`
                : isAr
                  ? `حفظ ${product.titleAr} في المفضلة`
                  : `Save ${product.titleEn} to wishlist`
            }
            className="group/heart absolute end-1 top-1 inline-flex h-11 w-11 items-center justify-center rounded-full"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF]/90 text-[var(--ink-obsidian)] shadow-sm transition-colors duration-150 group-hover/heart:bg-[#FFFFFF]">
              <HeartIcon
                size={15}
                filled={saved}
                className={saved ? "text-[var(--accent-crimson)]" : ""}
              />
            </span>
          </button>

          {/* Bottom-Start: Subtle Egyptian Craft Origin Pill */}
          <span className="pointer-events-none absolute bottom-2 start-2 inline-flex max-w-[78%] items-center gap-1 rounded-full bg-[#FBF8F3]/92 px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-obsidian)] shadow-xs">
            <MapPinIcon size={10} className="shrink-0 text-[var(--accent-fustat-hover)]" />
            <span className="truncate">{isAr ? product.originAr : product.originEn}</span>
          </span>

          {/* Bottom-End: Quick View on sm+ */}
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            aria-label={
              isAr
                ? `معاينة سريعة: ${product.titleAr}`
                : `Quick view ${product.titleEn}`
            }
            className="group/eye absolute bottom-1 end-1 hidden h-10 w-10 items-center justify-center rounded-full opacity-90 transition-opacity duration-150 sm:inline-flex lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF]/92 text-[var(--ink-obsidian)] shadow-sm group-hover/eye:bg-[#FFFFFF]">
              <EyeIcon size={15} />
            </span>
          </button>
        </div>

        {/* Clean Unboxed Typography Directly on Canvas */}
        <div className="flex flex-1 flex-col justify-between pt-2.5">
          <div>
            {/* Independent Seller Storefront Attribution */}
            {workshop ? (
              <Link
                href={`/workshops/${workshop.slug}`}
                className="flex min-h-[24px] items-center gap-1.5 text-[11px] font-bold text-[var(--accent-nile)] hover:underline"
              >
                <img
                  src={workshop.avatarImage}
                  alt={isAr ? workshop.nameAr : workshop.nameEn}
                  width={20}
                  height={20}
                  loading="lazy"
                  className="h-5 w-5 shrink-0 rounded-full border border-[var(--border-stone)] object-cover"
                />
                <span className="min-w-0 truncate">
                  {isAr ? workshop.nameAr : workshop.nameEn}
                </span>
                {workshop.isVerifiedSeal ? (
                  <ShieldCheckIcon
                    size={12}
                    className="shrink-0 text-[var(--accent-nile)]"
                  />
                ) : null}
              </Link>
            ) : null}

            <Link
              href={`/objects/${product.slug}`}
              transitionTypes={[transitionType]}
              className="mt-1 block"
            >
              <h3
                id={`craft-title-${product.id}`}
                className="line-clamp-2 min-h-[36px] text-[13px] font-medium leading-snug text-[var(--ink-obsidian)] hover:underline hover:underline-offset-4 sm:text-sm"
              >
                {isAr ? product.titleAr : product.titleEn}
              </h3>
            </Link>

            {/* Honest Fulfillment Status (Zero Fake Stars) + Compact Swatches */}
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5">
              {product.reviewCount > 0 && product.ratingAvg !== null ? (
                <span
                  data-testid="product-rating"
                  className="price-tabular inline-flex items-center gap-1 rounded-full bg-[var(--bg-sand)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-obsidian)]"
                >
                  <span className="text-[var(--color-brass-gold)]" aria-hidden="true">
                    ★
                  </span>
                  <Bdi>{product.ratingAvg.toFixed(1)}</Bdi>
                  <span className="text-[var(--ink-basalt)]">
                    (<Bdi>{product.reviewCount}</Bdi>)
                  </span>
                </span>
              ) : (
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    isReady48h
                      ? "bg-[#2E5A3C]/10 text-[#2E5A3C]"
                      : "bg-[var(--bg-sand)] text-[var(--ink-basalt)]"
                  }`}
                >
                  {isReady48h
                    ? isAr
                      ? "جاهز للشحن"
                      : "Ready to Ship"
                    : product.isBespoke
                      ? isAr
                        ? `تفصيل ${product.leadTimeDays} يوم`
                        : `Bespoke (${product.leadTimeDays}d)`
                      : isAr
                        ? `تجهيز ${product.leadTimeDays} أيام`
                        : `Made in ${product.leadTimeDays}d`}
                </span>
              )}

              {product.variants.length > 1 ? (
                <div
                  className="flex items-center gap-1"
                  role="group"
                  aria-label={isAr ? "الألوان المتاحة" : "Available finishes"}
                >
                  {product.variants.slice(0, 3).map((variant) => {
                    const selected = variant.id === selectedVariantId;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={!variant.inStock}
                        onClick={() => setSelectedVariantId(variant.id)}
                        aria-label={
                          variant.inStock
                            ? isAr
                              ? variant.labelAr
                              : variant.labelEn
                            : isAr
                              ? `${variant.labelAr} (غير متوفر)`
                              : `${variant.labelEn} (sold out)`
                        }
                        aria-pressed={selected}
                        title={isAr ? variant.labelAr : variant.labelEn}
                        className={`relative inline-flex h-5 w-5 items-center justify-center rounded-full border bg-[var(--bg-plaster)] transition-colors duration-150 ${
                          selected
                            ? "border-[var(--ink-obsidian)] ring-1 ring-[var(--ink-obsidian)] ring-offset-1"
                            : "border-[var(--border-control)] hover:border-[var(--ink-obsidian)]"
                        } ${!variant.inStock ? "opacity-40" : ""}`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-[#181614]/10"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          {/* Price + Compact Add to Bag Row */}
          <div className="mt-2 flex items-center justify-between gap-1.5 pt-1">
            <div className="min-w-0">
              <p className="price-tabular truncate text-[15px] font-bold text-[var(--ink-obsidian)] sm:text-base">
                <Bdi>{product.pricing.frontPriceEgp.toLocaleString("en-US")}</Bdi>{" "}
                <span className="text-[11px] font-semibold">
                  {isAr ? "ج.م" : "EGP"}
                </span>
              </p>
            </div>

            {cartEntry ? (
              <div
                role="group"
                aria-label={isAr ? "كمية في الحقيبة" : "Quantity in bag"}
                className="inline-flex h-9 shrink-0 items-center rounded-full border border-[var(--accent-fustat)] bg-[var(--bg-sand)] px-0.5"
              >
                <button
                  type="button"
                  aria-label={
                    isAr
                      ? `إنقاص كمية ${product.titleAr}`
                      : `Decrease quantity of ${product.titleEn}`
                  }
                  onClick={() =>
                    updateQuantity(
                      product.slug,
                      activeVariant.id,
                      cartEntry.quantity - 1,
                    )
                  }
                  className="inline-flex h-8 w-7 items-center justify-center rounded-full text-sm font-bold text-[var(--ink-obsidian)] transition-colors duration-150 hover:bg-[var(--bg-plaster)]"
                >
                  -
                </button>
                <span
                  role="status"
                  aria-live="polite"
                  className="price-tabular min-w-[18px] text-center text-xs font-bold text-[var(--ink-obsidian)]"
                >
                  <Bdi>{cartEntry.quantity}</Bdi>
                </span>
                <button
                  type="button"
                  disabled={cartEntry.quantity >= 20}
                  aria-label={
                    isAr
                      ? `زيادة كمية ${product.titleAr}`
                      : `Increase quantity of ${product.titleEn}`
                  }
                  onClick={() =>
                    updateQuantity(
                      product.slug,
                      activeVariant.id,
                      cartEntry.quantity + 1,
                    )
                  }
                  className="inline-flex h-8 w-7 items-center justify-center rounded-full text-sm font-bold text-[var(--ink-obsidian)] transition-colors duration-150 hover:bg-[var(--bg-plaster)] disabled:opacity-40"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                aria-label={
                  isAr
                    ? `أضف ${product.titleAr} إلى الحقيبة`
                    : `Add ${product.titleEn} to bag`
                }
                onClick={() =>
                  addItem({
                    slug: product.slug,
                    variantId: activeVariant.id,
                    quantity: 1,
                  })
                }
                className="khatm-btn-primary inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1 px-3 text-[11px] font-semibold"
              >
                <BagIcon size={13} />
                <span>{isAr ? "أضف" : "Add"}</span>
              </button>
            )}
          </div>
        </div>
      </article>

      <QuickViewModal
        product={product}
        open={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        locale={locale}
      />
    </>
  );
}
