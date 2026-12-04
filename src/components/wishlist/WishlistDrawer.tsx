"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useWishlist } from "@/components/wishlist/WishlistContext";
import { useCart } from "@/components/cart/CartContext";
import { getProductBySlug } from "@/data/catalog";
import { Bdi } from "@/components/Bdi";
import { CloseIcon, HeartIcon } from "@/components/Icons";

export function WishlistDrawer({ locale }: { locale: "ar" | "en" }) {
  const { savedSlugs, isDrawerOpen, closeDrawer, toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const isAr = locale === "ar";
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const suppressFocusRestoreRef = useRef(false);
  const [liveMessage, setLiveMessage] = useState("");

  useEffect(() => {
    if (!isDrawerOpen) return;

    suppressFocusRestoreRef.current = false;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const body = document.body;
    const root = document.documentElement;
    const previousOverflow = body.style.overflow;
    const previousRootOverflow = root.style.overflow;
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const getFocusable = () => {
      const panel = panelRef.current;
      if (!panel) return [] as HTMLElement[];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (!panelRef.current?.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
        return;
      }
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      root.style.overflow = previousRootOverflow;
      if (!suppressFocusRestoreRef.current && previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [isDrawerOpen, closeDrawer]);

  const handleMoveToBag = (
    slug: string,
    variantId: string,
    title: string,
    hasStock: boolean,
  ) => {
    if (!hasStock) return;
    suppressFocusRestoreRef.current = true;
    addItem({ slug, variantId, quantity: 1 });
    setLiveMessage(
      isAr ? `نُقلت ${title} إلى الحقيبة` : `${title} moved to bag`,
    );
    closeDrawer();
  };

  const handleRemove = (slug: string, title: string) => {
    toggleWishlist(slug);
    setLiveMessage(
      isAr
        ? `أُزيلت ${title} من المفضلة`
        : `${title} removed from saved pieces`,
    );
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());
  };

  if (!isDrawerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#181614]/50 sm:items-stretch sm:justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <div
        ref={panelRef}
        className="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[20px] border-t border-[var(--border-stone)] bg-[var(--bg-plaster)] shadow-[var(--shadow-card-hover)] sm:h-full sm:max-h-none sm:max-w-md sm:rounded-t-none sm:rounded-s-[20px] sm:border-s sm:border-t-0"
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-[var(--border-strong)] sm:hidden"
        />

        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-stone)] px-5 py-4">
          <div className="min-w-0">
            <h2
              id="wishlist-drawer-title"
              className="text-lg font-bold text-[var(--ink-obsidian)]"
            >
              {isAr ? "المقتنيات المحفوظة" : "Saved Craft Pieces"}
            </h2>
            <p
              aria-live="polite"
              className="price-tabular mt-0.5 text-xs text-[var(--ink-basalt)]"
            >
              {savedSlugs.length > 0 ? (
                <>
                  <Bdi>{savedSlugs.length}</Bdi> {isAr ? "قطعة محفوظة" : "saved pieces"}
                </>
              ) : isAr ? (
                "لا توجد قطع محفوظة"
              ) : (
                "No saved pieces yet"
              )}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border-control)] px-4 text-sm font-medium text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
          >
            <CloseIcon size={16} />
            <span>{isAr ? "إغلاق" : "Close"}</span>
          </button>
        </div>

        <p aria-live="polite" className="sr-only">
          {liveMessage}
        </p>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {savedSlugs.length === 0 ? (
            <div className="py-12 text-center">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-sand)] text-[var(--accent-crimson)]">
                <HeartIcon size={24} />
              </span>
              <h3 className="mt-4 text-base font-bold text-[var(--ink-obsidian)]">
                {isAr ? "قائمتك فارغة" : "Your saved list is empty"}
              </h3>
              <p className="mt-1 text-sm text-[var(--ink-basalt)]">
                {isAr
                  ? "اضغط على أيقونة القلب فوق أي قطعة لحفظها هنا والرجوع إليها لاحقاً."
                  : "Tap the heart on any piece to bookmark it here for later."}
              </p>
              <Link
                href="/objects"
                onClick={closeDrawer}
                className="khatm-btn-primary mt-5 inline-flex min-h-[48px] items-center justify-center px-6 text-sm font-semibold"
              >
                {isAr ? "تصفّح المقتنيات" : "Browse Objects"}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-stone)]">
              {savedSlugs.map((slug) => {
                const product = getProductBySlug(slug);
                if (!product) return null;
                const title = isAr ? product.titleAr : product.titleEn;
                const inStockVariant = product.variants.find((v) => v.inStock);
                const defaultVariant = inStockVariant?.id;
                return (
                  <li key={slug} className="flex gap-4 py-4">
                    <img
                      src={product.heroImage}
                      alt={title}
                      width={76}
                      height={95}
                      className="h-24 w-20 shrink-0 rounded-2xl object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <p className="text-xs text-[var(--ink-basalt)]">
                          {isAr ? product.originAr : product.originEn}
                        </p>
                        <Link
                          href={`/objects/${product.slug}`}
                          onClick={closeDrawer}
                          className="mt-0.5 block text-sm font-semibold text-[var(--ink-obsidian)] hover:underline"
                        >
                          {title}
                        </Link>
                        <p className="price-tabular mt-1 text-sm font-bold text-[var(--ink-obsidian)]">
                          <Bdi>{product.pricing.frontPriceEgp.toLocaleString("en-US")}</Bdi>{" "}
                          {isAr ? "ج.م" : "EGP"}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleMoveToBag(
                              product.slug,
                              defaultVariant ?? "",
                              title,
                              Boolean(inStockVariant),
                            )
                          }
                          disabled={!inStockVariant}
                          className="khatm-btn-primary min-h-[44px] px-4 text-xs font-semibold disabled:opacity-50"
                        >
                          {inStockVariant
                            ? isAr
                              ? "نقل للحقيبة"
                              : "Move to Bag"
                            : isAr
                              ? "غير متوفر حالياً"
                              : "Sold out"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(product.slug, title)}
                          className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-control)] px-3 text-xs font-medium text-[var(--ink-basalt)] hover:text-[var(--status-crimson)]"
                        >
                          {isAr ? "إزالة" : "Remove"}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-[var(--border-stone)] bg-[var(--bg-limestone)] px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3">
          <p className="text-xs leading-relaxed text-[var(--ink-basalt)]">
            {isAr
              ? "القطع المحفوظة تبقى على هذا الجهاز. نقل القطعة للحقيبة لا يحجزها حتى تأكيد الطلب."
              : "Saved pieces stay on this device. Moving a piece to the bag does not reserve it until checkout is confirmed."}
          </p>
        </div>
      </div>
    </div>
  );
}
