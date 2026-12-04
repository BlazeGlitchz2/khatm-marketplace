"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useCart, type CartItem } from "@/components/cart/CartContext";
import { getProductBySlug } from "@/data/catalog";
import { findGovernorateByCode } from "@/lib/egypt-governorates";
import { evaluateOrderRiskGate } from "@/lib/pricing";
import { Bdi } from "@/components/Bdi";
import { BagIcon, CloseIcon } from "@/components/Icons";

interface RemovedSnapshot {
  item: CartItem;
  title: string;
}

export function CartDrawer({ locale }: { locale: "ar" | "en" }) {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    addItem,
    totalCount,
    subtotalEgp,
    hasBespokeItem,
  } = useCart();

  const isAr = locale === "ar";
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const undoTimerRef = useRef<number | null>(null);
  const [lastRemoved, setLastRemoved] = useState<RemovedSnapshot | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const cairoZone = findGovernorateByCode("cairo");
  const estShippingEgp = cairoZone?.shippingEgp ?? 97;
  const prepaidPreview = evaluateOrderRiskGate({
    itemsFrontPriceEgp: subtotalEgp,
    shippingEgp: estShippingEgp,
    hasBespokeItem,
    paymentChoice: "prepaid_instapay",
  });
  const prepaidSavingsEgp = prepaidPreview.prepaidDiscountEgp;
  const estimatedTotalEgp = prepaidPreview.finalOrderTotalEgp;

  useEffect(() => {
    if (!isDrawerOpen) return;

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
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [isDrawerOpen, closeDrawer]);

  useEffect(() => {
    if (isDrawerOpen) return;
    setLastRemoved(null);
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }, [isDrawerOpen]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const handleQuantityChange = (
    item: CartItem,
    nextQuantity: number,
    title: string,
  ) => {
    updateQuantity(item.slug, item.variantId, nextQuantity);
    setLiveMessage(
      isAr
        ? `تم تحديث كمية ${title} إلى ${nextQuantity}`
        : `${title} quantity updated to ${nextQuantity}`,
    );
  };

  const handleRemove = (item: CartItem, title: string) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    removeItem(item.slug, item.variantId);
    setLastRemoved({ item, title });
    setLiveMessage(
      isAr ? `أُزيلت ${title} من الحقيبة` : `${title} removed from bag`,
    );
    undoTimerRef.current = window.setTimeout(() => {
      setLastRemoved(null);
      undoTimerRef.current = null;
    }, 6000);
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());
  };

  const handleUndo = () => {
    if (!lastRemoved) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    addItem(lastRemoved.item);
    setLiveMessage(
      isAr
        ? `أُعيدت ${lastRemoved.title} إلى الحقيبة`
        : `${lastRemoved.title} restored to bag`,
    );
    setLastRemoved(null);
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());
  };

  if (!isDrawerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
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
              id="cart-drawer-title"
              className="text-lg font-bold text-[var(--ink-obsidian)]"
            >
              {isAr ? "حقيبة المقتنيات" : "Your Bag"}
            </h2>
            <p
              aria-live="polite"
              className="price-tabular mt-0.5 text-xs text-[var(--ink-basalt)]"
            >
              {totalCount > 0 ? (
                <>
                  <Bdi>{totalCount}</Bdi> {isAr ? "قطعة" : "pieces"}
                </>
              ) : isAr ? (
                "لا توجد قطع بعد"
              ) : (
                "No pieces yet"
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
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-sand)] text-[var(--ink-basalt)]">
                <BagIcon size={24} />
              </span>
              <h3 className="mt-4 text-base font-bold text-[var(--ink-obsidian)]">
                {isAr ? "حقيبتك فارغة" : "Your bag is empty"}
              </h3>
              <p className="mt-1 text-sm text-[var(--ink-basalt)]">
                {isAr
                  ? "ابدأ باستعراض أعمال الورش الموثقة وأضف قطعة واحدة على الأقل."
                  : "Browse verified workshop pieces and add at least one object."}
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
              {items.map((item) => {
                const product = getProductBySlug(item.slug);
                if (!product) return null;
                const variant = product.variants.find(
                  (v) => v.id === item.variantId,
                );
                const title = isAr ? product.titleAr : product.titleEn;
                return (
                  <li
                    key={`${item.slug}-${item.variantId}`}
                    className="flex gap-4 py-4"
                  >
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
                        {variant ? (
                          <p className="mt-0.5 text-xs text-[var(--ink-basalt)]">
                            {isAr ? variant.labelAr : variant.labelEn}
                          </p>
                        ) : null}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-full border border-[var(--border-control)] bg-[var(--bg-limestone)]">
                          <button
                            type="button"
                            onClick={() =>
                              handleQuantityChange(item, item.quantity - 1, title)
                            }
                            disabled={item.quantity <= 1}
                            aria-label={
                              isAr
                                ? `إنقاص كمية ${title}`
                                : `Decrease quantity of ${title}`
                            }
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-base font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)] disabled:opacity-40"
                          >
                            <span aria-hidden="true">-</span>
                          </button>
                          <span className="price-tabular inline-flex min-w-[28px] items-center justify-center text-sm font-semibold">
                            <Bdi>{item.quantity}</Bdi>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleQuantityChange(item, item.quantity + 1, title)
                            }
                            disabled={item.quantity >= 20}
                            aria-label={
                              isAr
                                ? `زيادة كمية ${title}`
                                : `Increase quantity of ${title}`
                            }
                            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-base font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)] disabled:opacity-40"
                          >
                            <span aria-hidden="true">+</span>
                          </button>
                        </div>

                        <div className="text-end">
                          <p className="price-tabular text-sm font-semibold text-[var(--ink-obsidian)]">
                            <Bdi>
                              {(
                                product.pricing.frontPriceEgp * item.quantity
                              ).toLocaleString("en-US")}
                            </Bdi>{" "}
                            {isAr ? "ج.م" : "EGP"}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleRemove(item, title)}
                            className="mt-1 inline-flex min-h-[44px] items-center text-xs text-[var(--status-crimson)] underline underline-offset-2"
                          >
                            {isAr ? "إزالة" : "Remove"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {lastRemoved ? (
          <div className="flex items-center justify-between gap-3 border-t border-[var(--border-stone)] bg-[var(--bg-sand)] px-5 py-3 text-xs text-[var(--ink-basalt)]">
            <span className="min-w-0 truncate">
              {isAr
                ? `أُزيلت ${lastRemoved.title}`
                : `Removed ${lastRemoved.title}`}
            </span>
            <button
              type="button"
              onClick={handleUndo}
              className="min-h-[40px] shrink-0 rounded-full border border-[var(--border-control)] bg-[var(--bg-plaster)] px-4 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-linen)]"
            >
              {isAr ? "تراجع" : "Undo"}
            </button>
          </div>
        ) : null}

        {items.length > 0 ? (
          <div className="border-t border-[var(--border-stone)] bg-[var(--bg-limestone)] px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--ink-basalt)]">
                  {isAr ? "إجمالي المقتنيات (شامل الحماية)" : "All-In Subtotal"}
                </dt>
                <dd className="price-tabular font-semibold">
                  <Bdi>{subtotalEgp.toLocaleString("en-US")}</Bdi>{" "}
                  {isAr ? "ج.م" : "EGP"}
                </dd>
              </div>
              {prepaidSavingsEgp > 0 ? (
                <div className="flex justify-between gap-3 text-xs text-[var(--status-olive)]">
                  <dt>{isAr ? "وفر الدفع المسبق (2%)" : "Prepaid -2% Savings Preview"}</dt>
                  <dd className="price-tabular font-semibold">
                    -<Bdi>{prepaidSavingsEgp.toLocaleString("en-US")}</Bdi>{" "}
                    {isAr ? "ج.م" : "EGP"}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3 text-xs text-[var(--ink-basalt)]">
                <dt>{isAr ? "شحن بوسطة (تقدير القاهرة)" : "Est. Bosta Shipping (Cairo)"}</dt>
                <dd className="price-tabular font-semibold">
                  <Bdi>{estShippingEgp.toLocaleString("en-US")}</Bdi>{" "}
                  {isAr ? "ج.م" : "EGP"}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-[var(--border-stone)] pt-2 text-base font-bold text-[var(--ink-obsidian)]">
                <dt>
                  {isAr ? "الإجمالي التقديري (دفع مسبق)" : "Estimated Total (Prepaid)"}
                </dt>
                <dd className="price-tabular">
                  <Bdi>{estimatedTotalEgp.toLocaleString("en-US")}</Bdi>{" "}
                  {isAr ? "ج.م" : "EGP"}
                </dd>
              </div>
            </dl>

            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-basalt)]">
              {hasBespokeItem
                ? isAr
                  ? "تضم الحقيبة قطعة تفصيل (مادة 41) تتطلب مقدم 20%. يُعاد حساب الشحن النهائي حسب المحافظة في صفحة الطلب."
                  : "Includes a custom Article 41 piece requiring a 20% deposit. Final shipping recalculates by governorate at checkout."
                : isAr
                  ? "السعر النهائي يتحدث فور اختيار محافظتك في صفحة الطلب."
                  : "Final shipping adjusts automatically by governorate at checkout."}
            </p>
            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="khatm-btn-primary mt-4 flex min-h-[48px] w-full items-center justify-center px-6 text-sm font-semibold"
            >
              {isAr ? "متابعة إلى إتمام الطلب" : "Proceed to Secure Checkout"}
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
