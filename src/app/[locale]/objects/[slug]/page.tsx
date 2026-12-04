import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getProductBySlug, getWorkshopBySlug, PRODUCTS } from "@/data/catalog";
import { CraftInspectorClient } from "@/components/CraftInspectorClient";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  const product = getProductBySlug(slug);
  if (!product) return {};

  return {
    title:
      locale === "ar" ? `${product.titleAr} | خَتم` : `${product.titleEn} | KHATM`,
    description:
      locale === "ar" ? product.shortDescAr : product.shortDescEn,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  setRequestLocale(locale);

  const product = getProductBySlug(slug);
  if (!product) notFound();

  const workshop = getWorkshopBySlug(product.workshopSlug);
  if (!workshop) notFound();

  return (
    <CraftInspectorClient
      product={product}
      workshop={workshop}
      locale={locale}
    />
  );
}
