"use client";

import { Link } from "@/i18n/navigation";
import type { CraftProduct } from "@/data/catalog";
import { useCart } from "@/components/cart/CartContext";
import { Bdi } from "@/components/Bdi";
import { BagIcon } from "@/components/Icons";

export function HeroKilnSpotlight({
  product,
  locale,
}: {
  product: CraftProduct;
  locale: "ar" | "en";
}) {
  const isAr = locale === "ar";
  const { addItem } = useCart();
  const defaultVariant =
    product.variants.find((v) => v.inStock)?.id ?? product.variants[0]!.id;

  return (
    <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-stone)] pt-5">
      <div className="flex min-w-0 items-center gap-3.5">
        <img
          src={product.heroImage}
          alt={isAr ? product.titleAr : product.titleEn}
          width={56}
          height={70}
          decoding="async"
          className="h-[70px] w-14 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--accent-nile)]">
            {isAr ? "قطعة من هذه الورشة" : "Featured From This Kiln"} ·{" "}
            {isAr ? product.originAr : product.originEn}
          </p>
          <Link
            href={`/objects/${product.slug}`}
            className="mt-0.5 line-clamp-2 block text-sm font-bold leading-snug text-[var(--ink-obsidian)] underline-offset-4 hover:underline"
          >
            {isAr ? product.titleAr : product.titleEn}
          </Link>
          <p className="price-tabular text-xs font-semibold text-[var(--ink-basalt)]">
            <Bdi>{product.pricing.frontPriceEgp.toLocaleString("en-US")}</Bdi>{" "}
            {isAr ? "ج.م (شامل الحماية)" : "EGP (All-In Protected)"}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          addItem({
            slug: product.slug,
            variantId: defaultVariant,
            quantity: 1,
          })
        }
        aria-label={
          isAr
            ? `أضف ${product.titleAr} إلى الحقيبة`
            : `Add ${product.titleEn} to bag`
        }
        className="khatm-btn-secondary inline-flex min-h-[44px] items-center gap-2 px-4 text-xs font-semibold"
      >
        <BagIcon size={15} />
        <span>{isAr ? "أضف للسلة فوراً" : "Quick Add"}</span>
      </button>
    </div>
  );
}
