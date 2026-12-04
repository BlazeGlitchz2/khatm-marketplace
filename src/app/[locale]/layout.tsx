import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import {
  El_Messiri,
  IBM_Plex_Sans,
  IBM_Plex_Sans_Arabic,
  IBM_Plex_Serif,
} from "next/font/google";
import { routing } from "@/i18n/routing";
import { AuthProvider } from "@/components/auth/AuthContext";
import { CartProvider } from "@/components/cart/CartContext";
import { WishlistProvider } from "@/components/wishlist/WishlistContext";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { WishlistDrawer } from "@/components/wishlist/WishlistDrawer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import "@/app/globals.css";

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ui-ar",
  display: "swap",
});

const elMessiri = El_Messiri({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display-ar",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ui-en",
  display: "swap",
});

const ibmPlexSerif = IBM_Plex_Serif({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal"],
  variable: "--font-display-en",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FBF8F3",
  colorScheme: "light",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  return {
    title: isAr
      ? "خَتم (KHATM) | سوق الحِرَف المصرية الموثّقة"
      : "KHATM (خَتم) | Verified Egyptian Handmade Marketplace",
    description: isAr
      ? "منصة للحرف اليدوية المصرية الموثّقة مباشرة من الورش في الفسطاط والفيوم وأخميم وأسيوط بتسعير شامل الحماية."
      : "Curated Egyptian handmade ceramics, textiles, glass, leather, and brass direct from verified workshops with All-In Protected Pricing.",
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const tNav = await getTranslations("nav");
  const isAr = locale === "ar";

  return (
    <html
      lang={isAr ? "ar-EG" : "en"}
      dir={isAr ? "rtl" : "ltr"}
      className={`${ibmPlexSansArabic.variable} ${elMessiri.variable} ${ibmPlexSans.variable} ${ibmPlexSerif.variable}`}
    >
      <body
        style={{
          fontFamily: isAr
            ? "var(--font-ui-ar), var(--font-ui-en), sans-serif"
            : "var(--font-ui-en), var(--font-ui-ar), sans-serif",
        }}
      >
        <div className="limestone-grain-layer" aria-hidden="true" />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <a href="#main-content" className="skip-link">
                  {tNav("skipToContent")}
                </a>
                <SiteHeader locale={isAr ? "ar" : "en"} />
                <main id="main-content" tabIndex={-1} className="min-h-[60dvh] pb-20 lg:pb-0">
                  {children}
                </main>
                <SiteFooter locale={isAr ? "ar" : "en"} />
                <CartDrawer locale={isAr ? "ar" : "en"} />
                <WishlistDrawer locale={isAr ? "ar" : "en"} />
                <MobileBottomNav locale={isAr ? "ar" : "en"} />
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
