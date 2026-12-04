import { setRequestLocale } from "next-intl/server";
import { StudioClient } from "@/components/StudioClient";

export default async function StudioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "en" ? "en" : "ar";
  setRequestLocale(locale);

  return <StudioClient locale={locale} />;
}
