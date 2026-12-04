import { permanentRedirect } from "next/navigation";

export default async function ProductSlugRedirect({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale = locale === "en" ? "en" : "ar";
  permanentRedirect(`/${safeLocale}/objects/${slug}`);
}
