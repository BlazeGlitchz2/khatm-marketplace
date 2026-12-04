"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { useCart } from "@/components/cart/CartContext";
import { useWishlist } from "@/components/wishlist/WishlistContext";
import {
  DEPARTMENTS,
  normalizeDepartmentSlug,
  searchCatalog,
  searchWorkshops,
} from "@/data/catalog";
import { Bdi } from "@/components/Bdi";
import { KhatmBrandMark } from "@/components/KhatmBrandMark";
import {
  BagIcon,
  CloseIcon,
  HeartIcon,
  LogoutIcon,
  MapPinIcon,
  MenuIcon,
  MessageSquareIcon,
  SearchIcon,
  ShieldCheckIcon,
  SlidersIcon,
  StoreIcon,
  TruckIcon,
  UserIcon,
} from "@/components/Icons";

type NavLinkItem = {
  href: string;
  label: string;
  badge?: string;
  categorySlug?: string;
};

function isNavLinkActive(
  item: NavLinkItem,
  pathname: string,
  searchParams: { get(key: string): string | null },
): boolean {
  if (item.categorySlug) {
    if (pathname !== "/objects") return false;
    const rawCat = searchParams.get("category");
    if (!rawCat) return false;
    return normalizeDepartmentSlug(rawCat) === item.categorySlug;
  }
  if (item.href === "/#craft-atlas") return false;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function Tier3NavList({
  items,
  isAr,
  activeHref,
}: {
  items: readonly NavLinkItem[];
  isAr: boolean;
  activeHref: string | null;
}) {
  return (
    <nav
      aria-label={isAr ? "أقسام السوق" : "Marketplace Departments"}
      className="hidden border-t border-[var(--border-stone)] bg-[var(--bg-plaster)] lg:block"
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-2 overflow-x-auto px-6 xl:px-8">
        {items.map((item) => {
          const active = item.href === activeHref;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border-b-2 px-2 text-[13px] font-semibold transition-colors duration-150 ${
                active
                  ? "border-[var(--accent-fustat)] text-[var(--accent-fustat-hover)]"
                  : "border-transparent text-[var(--ink-obsidian)] hover:border-[var(--border-strong)] hover:text-[var(--accent-nile)]"
              }`}
            >
              <span>{item.label}</span>
              {item.badge ? (
                <span className="rounded-full bg-[var(--bg-sand)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[var(--accent-fustat-hover)]">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function ActiveTier3Nav({
  items,
  isAr,
  pathname,
}: {
  items: readonly NavLinkItem[];
  isAr: boolean;
  pathname: string;
}) {
  const searchParams = useSearchParams();
  const activeItem = items.find((item) =>
    isNavLinkActive(item, pathname, searchParams),
  );
  return (
    <Tier3NavList
      items={items}
      isAr={isAr}
      activeHref={activeItem?.href ?? null}
    />
  );
}

function SearchQuerySync({
  pathname,
  onSync,
}: {
  pathname: string;
  onSync: (query: string, scope: string) => void;
}) {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const category = normalizeDepartmentSlug(searchParams.get("category") ?? "all");

  useEffect(() => {
    if (pathname === "/objects") {
      onSync(q, category);
    }
  }, [pathname, q, category, onSync]);

  return null;
}

export function SiteHeader({ locale }: { locale: "ar" | "en" }) {
  const t = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const pathname = usePathname();
  const router = useRouter();
  const { user, messagesCount, logout } = useAuth();
  const { totalCount, openDrawer: openCartDrawer } = useCart();
  const { savedSlugs, openDrawer: openWishlistDrawer } = useWishlist();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchScope, setSearchScope] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeResultIndex, setActiveResultIndex] = useState(-1);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackRefInput, setTrackRefInput] = useState("");
  const [trackResult, setTrackResult] = useState<string | null>(null);
  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const accountWrapperRef = useRef<HTMLDivElement>(null);
  const trackDialogRef = useRef<HTMLDivElement>(null);

  const isAr = locale === "ar";
  const otherLocale = isAr ? "en" : "ar";
  const isCheckoutRoute =
    pathname === "/checkout" || pathname.startsWith("/checkout/");

  const inlineResults = useMemo(() => {
    if (!searchQuery.trim() && !searchFocused) return [];
    return searchCatalog(searchQuery, searchScope).slice(0, 5);
  }, [searchQuery, searchScope, searchFocused]);

  const inlineWorkshops = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchWorkshops(searchQuery).slice(0, 2);
  }, [searchQuery]);

  const resultsOpen =
    searchFocused && (inlineResults.length > 0 || inlineWorkshops.length > 0);
  const activeResult = resultsOpen ? inlineResults[activeResultIndex] : undefined;

  useEffect(() => {
    setActiveResultIndex(-1);
  }, [inlineResults]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setAccountMenuOpen(false);
        setSearchFocused(false);
        setTrackOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
      if (
        accountWrapperRef.current &&
        !accountWrapperRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!trackOpen) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const body = document.body;
    const root = document.documentElement;
    const previousBodyOverflow = body.style.overflow;
    const previousRootOverflow = root.style.overflow;
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    const getFocusable = () => {
      const dialog = trackDialogRef.current;
      if (!dialog) return [] as HTMLElement[];
      return Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (!trackDialogRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousBodyOverflow;
      root.style.overflow = previousRootOverflow;
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [trackOpen]);

  const handleSyncSearch = useMemo(
    () => (q: string, scope: string) => {
      setSearchQuery(q);
      setSearchScope(scope);
    },
    [],
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    const params = new URLSearchParams();
    if (searchScope !== "all") params.set("category", searchScope);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    const qs = params.toString();
    router.push(qs ? `/objects?${qs}` : "/objects");
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!resultsOpen || inlineResults.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveResultIndex((prev) => (prev + 1) % inlineResults.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveResultIndex((prev) =>
        prev <= 0 ? inlineResults.length - 1 : prev - 1,
      );
      return;
    }
    if (event.key === "Enter" && activeResultIndex >= 0) {
      const target = inlineResults[activeResultIndex];
      if (!target) return;
      event.preventDefault();
      setSearchFocused(false);
      setActiveResultIndex(-1);
      router.push(`/objects/${target.slug}`);
      return;
    }
    if (event.key === "Escape") {
      setSearchFocused(false);
      setActiveResultIndex(-1);
    }
  };

  const handleLocaleSwitch = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const { search, hash } = window.location;
    if (!search && !hash) return;
    event.preventDefault();
    router.push(`${pathname}${search}${hash}`, { locale: otherLocale });
  };

  // PCI DSS 4.0.1 SAQ A: Isolated calm single bar on /checkout/*
  if (isCheckoutRoute) {
    return (
      <header className="border-b border-[var(--border-stone)] bg-[var(--bg-plaster)]">
        <div className="khatm-frieze" aria-hidden="true" />
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-[var(--ink-obsidian)]"
          >
            <KhatmBrandMark size={30} />
            <span
              className="text-2xl font-bold"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {tBrand("wordmark")}
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-nile)] bg-[var(--bg-limestone)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-nile)]">
              <ShieldCheckIcon size={15} />
              <span>{t("securedCheckout")}</span>
            </span>
            <Link
              href="/policies/returns"
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[var(--ink-basalt)] underline-offset-4 hover:underline"
            >
              {t("helpProtection")}
            </Link>
          </div>
        </div>
      </header>
    );
  }

  const tier3Links: NavLinkItem[] = [
    ...DEPARTMENTS.map((dept) => ({
      href: `/objects?category=${dept.slug}`,
      label: isAr ? dept.labelAr : dept.labelEn,
      categorySlug: dept.slug,
      badge: isAr ? dept.badgeAr : dept.badgeEn,
    })),
    { href: "/workshops", label: t("workshops") },
    { href: "/#craft-atlas", label: t("atlas") },
  ];

  return (
    <>
      <Suspense fallback={null}>
        <SearchQuerySync pathname={pathname} onSync={handleSyncSearch} />
      </Suspense>

      {/* Tier 1: Deep Nile Teal Company Bar */}
      <div className="hidden bg-[var(--accent-nile)] text-[#FFFFFF] lg:block">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-6 py-1 text-xs xl:px-8">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setTrackResult(null);
                setTrackOpen(true);
              }}
              className="inline-flex min-h-[30px] items-center gap-1.5 font-medium text-[#FFFFFF]/90 hover:text-[#FFFFFF] hover:underline"
            >
              <TruckIcon size={13} />
              <span>{t("trackOrder")}</span>
            </button>
            <Link
              href="/policies/returns"
              className="inline-flex min-h-[30px] items-center gap-1.5 font-medium text-[#FFFFFF]/90 hover:text-[#FFFFFF] hover:underline"
            >
              <ShieldCheckIcon size={13} />
              <span>{t("helpProtection")}</span>
            </Link>
            {user?.role === "admin" ? (
              <Link
                href="/admin"
                className="inline-flex min-h-[30px] items-center gap-1.5 font-bold text-[#EAD1A4] hover:underline"
              >
                <SlidersIcon size={13} />
                <span>{isAr ? "لوحة الإدارة" : "Admin Console"}</span>
              </Link>
            ) : null}
          </div>

          <Link
            href="/studio"
            className="inline-flex min-h-[28px] items-center gap-1.5 rounded-full bg-[var(--accent-fustat)] px-3.5 text-[11px] font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[var(--accent-fustat-hover)]"
          >
            <StoreIcon size={13} />
            <span>{t("studio")}</span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="font-medium text-[#FFFFFF]/90">
              {t("delivery")}
            </span>
            <Link
              href={pathname || "/"}
              locale={otherLocale}
              onClick={handleLocaleSwitch}
              className="inline-flex min-h-[30px] items-center font-bold text-[#EAD1A4] hover:underline"
            >
              <Bdi>{isAr ? "العربية | EN" : "EN | العربية"}</Bdi>
            </Link>
          </div>
        </div>
      </div>

      {/* Tier 2: Crisp Pure-White Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-stone)] bg-[var(--bg-plaster)]/98 backdrop-blur-md">
        <div className="mx-auto max-w-[1360px] px-3 py-2 sm:px-6 lg:px-8 lg:py-2.5">
          <div className="flex items-center justify-between gap-2 lg:gap-6">
            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? t("close") : t("menu")}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)] sm:w-auto sm:gap-1.5 sm:px-2.5 lg:hidden"
            >
              {mobileMenuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
              <span className="hidden text-xs font-semibold sm:inline">
                {mobileMenuOpen ? t("close") : t("menu")}
              </span>
            </button>

            {/* Brand Lockup with Custom Octagonal KHATM Seal */}
            <Link
              href="/"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 text-[var(--ink-obsidian)]"
              aria-label={isAr ? "خَتم: الصفحة الرئيسية" : "KHATM: Home"}
            >
              <KhatmBrandMark size={30} />
              <div className="flex items-baseline gap-2">
                <span
                  className="text-xl font-bold tracking-tight sm:text-2xl"
                  style={{
                    fontFamily: isAr
                      ? "var(--font-display-ar), serif"
                      : "var(--font-display-en), serif",
                  }}
                >
                  {tBrand("wordmark")}
                </span>
                <span className="hidden text-xs font-medium text-[var(--ink-basalt)] sm:inline">
                  {tBrand("tagline")}
                </span>
              </div>
            </Link>

            {/* Recessed Etsy-Style Scoped Search Pill */}
            <div ref={searchWrapperRef} className="relative hidden flex-1 lg:block lg:max-w-2xl">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="flex h-11 items-center rounded-full border border-[var(--border-stone)] bg-[#F5F0E8] p-1 transition-colors duration-150 focus-within:border-[var(--accent-nile)] focus-within:bg-[var(--bg-plaster)]"
              >
                <label htmlFor="desktop-search-scope" className="sr-only">
                  {isAr ? "نطاق البحث" : "Search scope"}
                </label>
                <select
                  id="desktop-search-scope"
                  value={searchScope}
                  onChange={(e) => setSearchScope(e.target.value)}
                  className="h-9 rounded-s-full border-e border-[var(--border-stone)] bg-transparent pe-2.5 ps-3 text-xs font-semibold text-[var(--ink-obsidian)] focus:outline-none"
                >
                  <option value="all">{isAr ? "كل الفئات" : "All Crafts"}</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.slug} value={dept.slug}>
                      {isAr ? dept.shortAr : dept.shortEn}
                    </option>
                  ))}
                </select>

                <label htmlFor="desktop-search-input" className="sr-only">
                  {isAr ? "ابحث عن الحرف والورش المصرية" : "Search Egyptian crafts and workshops"}
                </label>
                <input
                  id="desktop-search-input"
                  type="search"
                  role="combobox"
                  aria-expanded={resultsOpen}
                  aria-controls={resultsOpen ? "desktop-search-results" : undefined}
                  aria-autocomplete="list"
                  aria-activedescendant={
                    activeResult
                      ? `desktop-search-result-${activeResult.id}`
                      : undefined
                  }
                  enterKeyHint="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={handleSearchKeyDown}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder={
                    isAr
                      ? "ابحث عن قطعة أو ورشة... مثال: فخار الفيوم، كليم، نحاس"
                      : "Search handmade crafts or verified workshops..."
                  }
                  className="h-9 min-w-0 flex-1 bg-transparent px-3 text-sm text-[var(--ink-obsidian)] placeholder:text-[var(--ink-basalt)] focus:outline-none"
                />

                <button
                  type="submit"
                  aria-label={t("search")}
                  className="khatm-btn-primary inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                >
                  <SearchIcon size={16} />
                </button>
              </form>

              {resultsOpen ? (
                <div className="absolute inset-x-0 top-12 z-40 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-3 shadow-[var(--shadow-card-hover)]">
                  {inlineWorkshops.length > 0 ? (
                    <div className="mb-2 border-b border-[var(--border-stone)] pb-2">
                      <p className="px-2 pb-1 text-[11px] font-bold text-[var(--ink-basalt)]">
                        {isAr ? "الورش المطابقة" : "Matching Workshops"}
                      </p>
                      <div className="flex flex-col gap-1">
                        {inlineWorkshops.map((w) => (
                          <Link
                            key={w.slug}
                            href={`/workshops/${w.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-2 py-1.5 hover:bg-[var(--bg-sand)]"
                          >
                            <div className="flex items-center gap-2.5">
                              <img
                                src={w.avatarImage}
                                alt={isAr ? w.nameAr : w.nameEn}
                                width={32}
                                height={32}
                                className="h-8 w-8 rounded-full border border-[var(--border-stone)] object-cover"
                              />
                              <div>
                                <p className="text-xs font-bold text-[var(--ink-obsidian)]">
                                  {isAr ? w.nameAr : w.nameEn}
                                </p>
                                <p className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-basalt)]">
                                  <MapPinIcon size={11} />
                                  <span>{isAr ? w.locationAr : w.locationEn}</span>
                                </p>
                              </div>
                            </div>
                            <span className="rounded-full bg-[var(--accent-nile)]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-nile)]">
                              {isAr ? "زيارة الورشة" : "Workshop"}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <ul
                    id="desktop-search-results"
                    role="listbox"
                    aria-label={isAr ? "نتائج البحث" : "Search results"}
                    className="divide-y divide-[var(--border-stone)]"
                  >
                    {inlineResults.map((item, index) => {
                      const selected = index === activeResultIndex;
                      return (
                        <li
                          key={item.id}
                          role="none"
                          onMouseEnter={() => setActiveResultIndex(index)}
                          className={selected ? "rounded-xl bg-[var(--bg-sand)]" : undefined}
                        >
                          <Link
                            id={`desktop-search-result-${item.id}`}
                            role="option"
                            aria-selected={selected}
                            href={`/objects/${item.slug}`}
                            onClick={() => {
                              setSearchFocused(false);
                              setActiveResultIndex(-1);
                            }}
                            className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl px-2 py-1.5 hover:bg-[var(--bg-sand)]"
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={item.heroImage}
                                alt={isAr ? item.titleAr : item.titleEn}
                                width={44}
                                height={44}
                                className="h-11 w-11 shrink-0 rounded-lg object-cover"
                              />
                              <div>
                                <p className="text-xs text-[var(--ink-basalt)]">
                                  {isAr ? item.originAr : item.originEn}
                                </p>
                                <p className="text-sm font-semibold text-[var(--ink-obsidian)]">
                                  {isAr ? item.titleAr : item.titleEn}
                                </p>
                              </div>
                            </div>
                            <span className="price-tabular shrink-0 text-sm font-bold text-[var(--ink-obsidian)]">
                              <Bdi>{item.pricing.frontPriceEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>

            {/* Clean Icon+Counter Actions (No Bulky Box Borders) */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <Link
                href={pathname || "/"}
                locale={otherLocale}
                onClick={handleLocaleSwitch}
                className="inline-flex min-h-[44px] min-w-[38px] items-center justify-center rounded-full px-1.5 text-xs font-bold text-[var(--accent-nile)] hover:bg-[var(--bg-sand)] lg:hidden"
              >
                <Bdi>{t("switchLang")}</Bdi>
              </Link>

              {/* Mobile Quick Account / Login Button */}
              <Link
                href={
                  user
                    ? user.role === "admin"
                      ? "/admin"
                      : "/account"
                    : "/login"
                }
                aria-label={
                  user
                    ? isAr
                      ? `الحساب: ${user.fullName}`
                      : `Account: ${user.fullName}`
                    : isAr
                      ? "تسجيل الدخول"
                      : "Sign In"
                }
                className="relative inline-flex min-h-[44px] min-w-[40px] items-center justify-center rounded-full px-2 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)] lg:hidden"
              >
                <UserIcon size={19} />
                {user ? (
                  <span
                    aria-hidden="true"
                    className="absolute end-1.5 top-2.5 h-2 w-2 rounded-full border border-[#FFFFFF] bg-[#22C55E]"
                  />
                ) : null}
              </Link>

              {/* Desktop Account / Admin / Login Trigger */}
              <div ref={accountWrapperRef} className="relative hidden lg:block">
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setAccountMenuOpen((v) => !v)}
                      aria-expanded={accountMenuOpen}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-stone)] bg-[var(--bg-limestone)] px-3.5 text-xs font-bold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                    >
                      <span className="relative inline-flex">
                        <UserIcon size={16} />
                        <span
                          aria-hidden="true"
                          className="absolute -end-1 -top-0.5 h-2 w-2 rounded-full border border-[#FFFFFF] bg-[#22C55E]"
                        />
                      </span>
                      <span className="max-w-[110px] truncate">{user.fullName}</span>
                    </button>

                    {accountMenuOpen ? (
                      <div className="absolute end-0 top-12 z-50 w-60 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-2 shadow-[var(--shadow-card-hover)]">
                        <div className="border-b border-[var(--border-stone)] px-3 py-2">
                          <p className="truncate text-xs font-bold text-[var(--ink-obsidian)]">
                            {user.fullName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--ink-basalt)]">
                            <Bdi>{user.phoneE164 ?? user.email ?? user.role}</Bdi>
                          </p>
                        </div>

                        <div className="mt-1 space-y-0.5 text-xs">
                          {user.role === "admin" ? (
                            <Link
                              href="/admin"
                              onClick={() => setAccountMenuOpen(false)}
                              className="flex min-h-[40px] items-center gap-2 rounded-xl px-3 font-bold text-[var(--accent-fustat-hover)] hover:bg-[var(--bg-sand)]"
                            >
                              <SlidersIcon size={15} />
                              <span>{isAr ? "لوحة الإدارة" : "Admin Console"}</span>
                            </Link>
                          ) : null}

                          <Link
                            href="/account"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex min-h-[40px] items-center justify-between gap-2 rounded-xl px-3 font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <MessageSquareIcon size={15} />
                              <span>{isAr ? "حسابي والرسائل" : "Account & Messages"}</span>
                            </span>
                            {messagesCount > 0 ? (
                              <span className="price-tabular rounded-full bg-[var(--bg-sand)] px-2 py-0.5 text-[10px] font-bold">
                                <Bdi>{messagesCount}</Bdi>
                              </span>
                            ) : null}
                          </Link>

                          {user.role === "artisan" || user.role === "admin" ? (
                            <Link
                              href="/studio"
                              onClick={() => setAccountMenuOpen(false)}
                              className="flex min-h-[40px] items-center gap-2 rounded-xl px-3 font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                            >
                              <StoreIcon size={15} />
                              <span>{isAr ? "استوديو الورشة" : "Workshop Studio"}</span>
                            </Link>
                          ) : null}

                          <button
                            type="button"
                            onClick={async () => {
                              setAccountMenuOpen(false);
                              await logout();
                              router.push("/");
                              router.refresh();
                            }}
                            className="flex min-h-[40px] w-full items-center gap-2 rounded-xl px-3 text-start font-semibold text-[var(--status-crimson)] hover:bg-[#FEF2F2]"
                          >
                            <LogoutIcon size={15} />
                            <span>{isAr ? "تسجيل الخروج" : "Sign Out"}</span>
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-control)] bg-[var(--bg-plaster)] px-4 text-xs font-bold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                  >
                    <UserIcon size={15} />
                    <span>{isAr ? "دخول" : "Sign In"}</span>
                  </Link>
                )}
              </div>

              <button
                type="button"
                onClick={openWishlistDrawer}
                aria-label={
                  isAr
                    ? `المفضلة (${savedSlugs.length})`
                    : `Wishlist (${savedSlugs.length})`
                }
                className="relative inline-flex min-h-[44px] min-w-[40px] items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)] sm:px-2.5"
              >
                <HeartIcon
                  size={19}
                  filled={savedSlugs.length > 0}
                  className={
                    savedSlugs.length > 0 ? "text-[var(--accent-crimson)]" : ""
                  }
                />
                <span className="hidden xl:inline">{t("wishlist")}</span>
                {savedSlugs.length > 0 ? (
                  <span className="price-tabular inline-flex min-w-[18px] items-center justify-center rounded-full bg-[var(--ink-obsidian)] px-1.5 py-0.5 text-[11px] font-bold text-[#FFFFFF]">
                    <Bdi>{savedSlugs.length}</Bdi>
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={openCartDrawer}
                aria-label={
                  isAr ? `الحقيبة (${totalCount})` : `Bag (${totalCount})`
                }
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
              >
                <BagIcon size={19} />
                <span className="hidden sm:inline">{t("bag")}</span>
                <span className="price-tabular inline-flex min-w-[20px] items-center justify-center rounded-full bg-[var(--accent-fustat)] px-1.5 py-0.5 text-[11px] font-bold text-[#FFFFFF]">
                  <Bdi>{totalCount}</Bdi>
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Row 2: Compact Recessed Search Pill */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="mt-1.5 flex h-10 items-center rounded-full border border-[var(--border-stone)] bg-[#F5F0E8] p-0.5 focus-within:border-[var(--accent-nile)] focus-within:bg-[var(--bg-plaster)] lg:hidden"
          >
            <label htmlFor="mobile-search-input" className="sr-only">
              {isAr ? "ابحث عن الحرف المصرية" : "Search Egyptian crafts"}
            </label>
            <input
              id="mobile-search-input"
              type="search"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث عن فخار، كليم، نحاس، ورشة..."
                  : "Search pottery, kilims, brass, workshops..."
              }
              className="h-9 min-w-0 flex-1 bg-transparent px-3.5 text-base text-[var(--ink-obsidian)] placeholder:text-[var(--ink-basalt)] focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              aria-label={t("search")}
              className="khatm-btn-primary inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            >
              <SearchIcon size={15} />
            </button>
          </form>
        </div>

        {/* Tier 3: Underlined Typographic Department Bar */}
        <Suspense
          fallback={
            <Tier3NavList items={tier3Links} isAr={isAr} activeHref={null} />
          }
        >
          <ActiveTier3Nav
            items={tier3Links}
            isAr={isAr}
            pathname={pathname}
          />
        </Suspense>

        {/* Mobile Labeled Navigation Drawer */}
        {mobileMenuOpen ? (
          <nav
            id="mobile-nav-drawer"
            aria-label={isAr ? "قائمة الهاتف" : "Mobile navigation"}
            className="max-h-[75dvh] overflow-y-auto border-t border-[var(--border-stone)] bg-[var(--bg-plaster)] px-4 py-3 lg:hidden"
          >
            {/* Mobile User / Auth Card */}
            <div className="mb-3 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-limestone)] p-3.5">
              {user ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--ink-obsidian)]">
                        {user.fullName}
                      </p>
                      <p className="truncate text-[11px] text-[var(--ink-basalt)]">
                        <Bdi>{user.phoneE164 ?? user.email ?? user.role}</Bdi>
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--accent-nile)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FFFFFF]">
                      {user.role}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-full border border-[var(--border-stone)] bg-[var(--bg-plaster)] px-3 text-xs font-bold text-[var(--ink-obsidian)]"
                    >
                      {isAr ? "حسابي والرسائل" : "Account & Inbox"}
                    </Link>
                    {user.role === "admin" ? (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="khatm-btn-primary inline-flex min-h-[38px] flex-1 items-center justify-center px-3 text-xs font-bold"
                      >
                        {isAr ? "لوحة الإدارة" : "Admin"}
                      </Link>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[var(--ink-obsidian)]">
                      {isAr ? "مرحباً بك في خَتم" : "Welcome to KHATM"}
                    </p>
                    <p className="text-[11px] text-[var(--ink-basalt)]">
                      {isAr ? "دخول سريع بالموبايل" : "Quick mobile OTP login"}
                    </p>
                  </div>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="khatm-btn-primary inline-flex min-h-[40px] shrink-0 items-center px-4 text-xs font-bold"
                  >
                    {isAr ? "تسجيل الدخول" : "Sign In"}
                  </Link>
                </div>
              )}
            </div>

            <ul className="flex flex-col divide-y divide-[var(--border-stone)]">
              {DEPARTMENTS.map((dept) => (
                <li key={dept.slug}>
                  <Link
                    href={`/objects?category=${dept.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between py-1.5 text-sm font-semibold text-[var(--ink-obsidian)]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: dept.dotHex }}
                      />
                      <span>{isAr ? dept.labelAr : dept.labelEn}</span>
                    </span>
                    <span aria-hidden="true">{isAr ? "‹" : "›"}</span>
                  </Link>
                </li>
              ))}
              {[
                { href: "/workshops", label: t("workshops") },
                { href: "/#craft-atlas", label: t("atlas") },
                { href: "/gihaz", label: t("gihaz") },
                { href: "/commissions", label: t("commissions") },
                { href: "/policies/returns", label: t("helpProtection") },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="flex min-h-[44px] items-center justify-between py-1.5 text-sm font-medium text-[var(--ink-obsidian)]"
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true">{isAr ? "‹" : "›"}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/studio"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between py-1.5 text-sm font-bold text-[var(--accent-fustat-hover)]"
                >
                  <span>{t("studio")}</span>
                  <span aria-hidden="true">{isAr ? "‹" : "›"}</span>
                </Link>
              </li>
            </ul>
          </nav>
        ) : null}
      </header>

      {/* Track Order Modal */}
      {trackOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="track-order-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181614]/50 px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTrackOpen(false);
          }}
        >
          <div
            ref={trackDialogRef}
            className="w-full max-w-md rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-6 shadow-[var(--shadow-card-hover)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-stone)] pb-3">
              <h2
                id="track-order-title"
                className="flex items-center gap-2 text-lg font-bold text-[var(--ink-obsidian)]"
              >
                <TruckIcon size={18} />
                <span>{t("trackOrder")}</span>
              </h2>
              <button
                type="button"
                onClick={() => setTrackOpen(false)}
                className="min-h-[44px] rounded-full border border-[var(--border-control)] px-4 text-xs font-semibold"
              >
                {t("close")}
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = trackRefInput.trim().toUpperCase();
                if (!cleaned.startsWith("KHM-")) {
                  setTrackResult(
                    isAr
                      ? "يرجى إدخال رقم طلب يبدأ بـ KHM- (مثال: KHM-265958)."
                      : "Enter an order reference starting with KHM- (e.g., KHM-265958).",
                  );
                } else {
                  setTrackResult(
                    isAr
                      ? `الطلب ${cleaned}: جاهز لدى الورشة للتغليف المزدوج وتسليمه إلى بوسطة.`
                      : `Order ${cleaned}: Staged at workshop for double-box packing and Bosta pickup.`,
                  );
                }
              }}
              className="mt-4 space-y-3"
            >
              <label htmlFor="track-ref-input" className="block text-sm font-medium">
                {isAr ? "رقم مرجع الطلب" : "Order Reference Number"}
              </label>
              <input
                id="track-ref-input"
                type="text"
                dir="ltr"
                autoFocus
                value={trackRefInput}
                onChange={(e) => setTrackRefInput(e.target.value)}
                placeholder="KHM-265958"
                className="min-h-[48px] w-full rounded-full border border-[var(--border-control)] bg-[var(--bg-limestone)] px-4 text-base sm:text-sm"
              />
              <button
                type="submit"
                className="khatm-btn-primary min-h-[48px] w-full px-5 text-sm font-semibold"
              >
                {isAr ? "استعلام الحالة" : "Check Order Status"}
              </button>
            </form>
            {trackResult ? (
              <p
                className="mt-4 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-sand)] p-3 text-sm text-[var(--ink-obsidian)]"
                role="status"
              >
                {trackResult}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
