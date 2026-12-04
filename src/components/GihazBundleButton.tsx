"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/CartContext";

export function GihazBundleButton({
  items,
  locale,
}: {
  items: { slug: string; variantId: string }[];
  locale: "ar" | "en";
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const resetTimerRef = useRef<number | null>(null);
  const isAr = locale === "ar";

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleAddBundle = () => {
    for (const entry of items) {
      addItem({ slug: entry.slug, variantId: entry.variantId, quantity: 1 });
    }
    setAdded(true);
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleAddBundle}
        className="khatm-btn-primary min-h-[48px] px-5 text-sm font-semibold"
      >
        {added
          ? isAr
            ? "أُضيفت المجموعة إلى الحقيبة"
            : "Bundle Added to Bag"
          : isAr
            ? `أضف المجموعة كاملة (${items.length} قطع) للحقيبة`
            : `Add Curated ${items.length}-Piece Set to Bag`}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {added
          ? isAr
            ? "أُضيفت كل قطع المجموعة إلى الحقيبة"
            : "All set pieces added to bag"
          : ""}
      </span>
    </>
  );
}
