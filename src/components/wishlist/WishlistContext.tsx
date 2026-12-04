"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getProductBySlug } from "@/data/catalog";

interface WishlistContextValue {
  savedSlugs: string[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleWishlist: (slug: string) => void;
  isSaved: (slug: string) => boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const WISHLIST_STORAGE_KEY = "khatm_wishlist_v1";

function normalizeSlugs(raw: unknown): string[] {
  const source = Array.isArray(raw) ? (raw as unknown[]) : [];
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const entry of source) {
    if (typeof entry !== "string" || seen.has(entry)) continue;
    if (!getProductBySlug(entry)) continue;
    seen.add(entry);
    normalized.push(entry);
  }

  return normalized;
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) {
        setSavedSlugs(normalizeSlugs(JSON.parse(saved)));
      }
    } catch {
      // Ignore storage read failure
    }
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(savedSlugs));
    } catch {
      // Ignore storage write failure
    }
  }, [savedSlugs, hasHydrated]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== WISHLIST_STORAGE_KEY) return;
      if (event.newValue === null) {
        setSavedSlugs([]);
        return;
      }
      try {
        setSavedSlugs(normalizeSlugs(JSON.parse(event.newValue)));
      } catch {
        // Ignore malformed cross-tab payload
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const toggleWishlist = useCallback((slug: string) => {
    if (!getProductBySlug(slug)) return;
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }, []);

  const isSaved = useCallback(
    (slug: string) => savedSlugs.includes(slug),
    [savedSlugs],
  );

  return (
    <WishlistContext.Provider
      value={{
        savedSlugs,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        toggleWishlist,
        isSaved,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return ctx;
}
