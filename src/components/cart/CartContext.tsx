"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getProductBySlug } from "@/data/catalog";

export interface CartItem {
  slug: string;
  variantId: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem) => void;
  updateQuantity: (slug: string, variantId: string, quantity: number) => void;
  removeItem: (slug: string, variantId: string) => void;
  clearCart: () => void;
  totalCount: number;
  subtotalEgp: number;
  hasBespokeItem: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "khatm_bag_v1";
const MAX_QUANTITY = 20;

function normalizeItems(raw: unknown): CartItem[] {
  const source = Array.isArray(raw) ? (raw as unknown[]) : [];
  const seen = new Set<string>();
  const normalized: CartItem[] = [];

  for (const entry of source) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    if (typeof record.slug !== "string" || typeof record.variantId !== "string") {
      continue;
    }
    const product = getProductBySlug(record.slug);
    if (!product) continue;
    if (!product.variants.some((variant) => variant.id === record.variantId)) {
      continue;
    }
    const key = `${record.slug}::${record.variantId}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const rawQuantity =
      typeof record.quantity === "number" && Number.isFinite(record.quantity)
        ? Math.trunc(record.quantity)
        : 1;
    normalized.push({
      slug: record.slug,
      variantId: record.variantId,
      quantity: Math.min(MAX_QUANTITY, Math.max(1, rawQuantity)),
    });
  }

  return normalized;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(normalizeItems(JSON.parse(saved)));
      }
    } catch {
      // Ignore storage read failure
    }
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write failure
    }
  }, [items, hasHydrated]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === null) {
        setItems([]);
        return;
      }
      try {
        setItems(normalizeItems(JSON.parse(event.newValue)));
      } catch {
        // Ignore malformed cross-tab payload
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const removeItem = useCallback((slug: string, variantId: string) => {
    setItems((prev) =>
      prev.filter((item) => !(item.slug === slug && item.variantId === variantId)),
    );
  }, []);

  const addItem = useCallback((incoming: CartItem) => {
    const incomingQuantity = Math.min(
      MAX_QUANTITY,
      Math.max(1, Math.trunc(incoming.quantity)),
    );
    setItems((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.slug === incoming.slug && item.variantId === incoming.variantId,
      );
      if (idx >= 0) {
        return prev.map((entry, index) =>
          index === idx
            ? {
                ...entry,
                quantity: Math.min(MAX_QUANTITY, entry.quantity + incomingQuantity),
              }
            : entry,
        );
      }
      return [...prev, { ...incoming, quantity: incomingQuantity }];
    });
    setIsDrawerOpen(true);
  }, []);

  const updateQuantity = useCallback(
    (slug: string, variantId: string, quantity: number) => {
      if (!Number.isFinite(quantity) || quantity <= 0) {
        removeItem(slug, variantId);
        return;
      }
      const clamped = Math.min(MAX_QUANTITY, Math.trunc(quantity));
      setItems((prev) =>
        prev.map((item) =>
          item.slug === slug && item.variantId === variantId
            ? { ...item, quantity: clamped }
            : item,
        ),
      );
    },
    [removeItem],
  );

  const clearCart = useCallback(() => setItems([]), []);

  const summary = useMemo(() => {
    let totalCount = 0;
    let subtotalEgp = 0;
    let hasBespokeItem = false;

    for (const item of items) {
      const product = getProductBySlug(item.slug);
      if (!product) continue;
      totalCount += item.quantity;
      subtotalEgp += product.pricing.frontPriceEgp * item.quantity;
      if (product.isBespoke) hasBespokeItem = true;
    }

    return { totalCount, subtotalEgp, hasBespokeItem };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
