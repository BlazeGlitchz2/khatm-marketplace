import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { CheckoutClient } from "@/components/CheckoutClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const isAr = rawLocale !== "en";
  return {
    title: isAr ? "إتمام الطلب | خَتم" : "Checkout | KHATM",
    robots: { index: false, follow: false },
  };
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  setRequestLocale(locale);

  return <CheckoutClient locale={locale} />;
}
