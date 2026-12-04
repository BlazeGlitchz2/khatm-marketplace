"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { useCart } from "@/components/cart/CartContext";
import { Bdi } from "@/components/Bdi";
import {
  BagIcon,
  GridIcon,
  HomeIcon,
  StoreIcon,
  UserIcon,
} from "@/components/Icons";

export function MobileBottomNav({ locale }: { locale: "ar" | "en" }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { user, messagesCount } = useAuth();
  const { totalCount, openDrawer } = useCart();
  const isAr = locale === "ar";

  const hideOnRoute =
    pathname.startsWith("/checkout") ||
    (pathname.startsWith("/objects/") && pathname !== "/objects") ||
    pathname.startsWith("/product/");

  if (hideOnRoute) return null;

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const accountHref = user
    ? user.role === "admin"
      ? "/admin"
      : "/account"
    : "/login";

  const accountActive =
    isActive("/account") || isActive("/admin") || isActive("/login");

  const accountLabel = user
    ? user.role === "admin"
      ? isAr
        ? "الإدارة"
        : "Admin"
      : isAr
        ? "حسابي"
        : "Account"
    : isAr
      ? "الدخول"
      : "Sign In";

  return (
    <nav
      aria-label={isAr ? "شريط التنقل السريع" : "Mobile bottom navigation"}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-stone)] bg-[var(--bg-plaster)]/96 px-1.5 pb-[max(6px,env(safe-area-inset-bottom,0px))] pt-1 shadow-[0_-4px_20px_-4px_rgba(24,22,20,0.08)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        <Link
          href="/"
          aria-current={isActive("/") ? "page" : undefined}
          className={`relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-semibold transition-colors ${
            isActive("/")
              ? "bg-[var(--bg-sand)] text-[var(--accent-fustat-hover)]"
              : "text-[var(--ink-basalt)]"
          }`}
        >
          {isActive("/") ? (
            <span
              aria-hidden="true"
              className="absolute top-0.5 h-0.5 w-6 rounded-full bg-[var(--accent-fustat)]"
            />
          ) : null}
          <HomeIcon size={18} />
          <span>{t("home")}</span>
        </Link>

        <Link
          href="/objects"
          aria-current={isActive("/objects") ? "page" : undefined}
          className={`relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-semibold transition-colors ${
            isActive("/objects")
              ? "bg-[var(--bg-sand)] text-[var(--accent-fustat-hover)]"
              : "text-[var(--ink-basalt)]"
          }`}
        >
          {isActive("/objects") ? (
            <span
              aria-hidden="true"
              className="absolute top-0.5 h-0.5 w-6 rounded-full bg-[var(--accent-fustat)]"
            />
          ) : null}
          <GridIcon size={18} />
          <span>{t("objects")}</span>
        </Link>

        <Link
          href="/workshops"
          aria-current={isActive("/workshops") ? "page" : undefined}
          className={`relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-semibold transition-colors ${
            isActive("/workshops")
              ? "bg-[var(--bg-sand)] text-[var(--accent-fustat-hover)]"
              : "text-[var(--ink-basalt)]"
          }`}
        >
          {isActive("/workshops") ? (
            <span
              aria-hidden="true"
              className="absolute top-0.5 h-0.5 w-6 rounded-full bg-[var(--accent-fustat)]"
            />
          ) : null}
          <StoreIcon size={18} />
          <span>{t("workshopsShort")}</span>
        </Link>

        <button
          type="button"
          onClick={openDrawer}
          aria-label={
            isAr ? `الحقيبة (${totalCount})` : `Bag (${totalCount})`
          }
          className="relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-semibold text-[var(--ink-basalt)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink-obsidian)]"
        >
          <span className="relative inline-flex">
            <BagIcon size={18} />
            {totalCount > 0 ? (
              <span className="price-tabular absolute -end-2.5 -top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-[var(--accent-crimson)] px-1 text-[11px] font-bold text-[var(--bg-plaster)]">
                <Bdi>{totalCount}</Bdi>
              </span>
            ) : null}
          </span>
          <span>{t("bag")}</span>
        </button>

        <Link
          href={accountHref}
          aria-current={accountActive ? "page" : undefined}
          className={`relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-semibold transition-colors ${
            accountActive
              ? "bg-[var(--bg-sand)] text-[var(--accent-fustat-hover)]"
              : "text-[var(--ink-basalt)]"
          }`}
        >
          {accountActive ? (
            <span
              aria-hidden="true"
              className="absolute top-0.5 h-0.5 w-6 rounded-full bg-[var(--accent-fustat)]"
            />
          ) : null}
          <span className="relative inline-flex">
            <UserIcon size={18} />
            {user ? (
              <span
                aria-hidden="true"
                className="absolute -end-1.5 -top-0.5 h-2 w-2 rounded-full border border-[#FFFFFF] bg-[#22C55E]"
              />
            ) : null}
            {user && messagesCount > 0 ? (
              <span className="sr-only">
                {messagesCount} messages
              </span>
            ) : null}
          </span>
          <span>{accountLabel}</span>
        </Link>
      </div>
    </nav>
  );
}
