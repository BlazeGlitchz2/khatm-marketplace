import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginClient } from "@/components/auth/LoginClient";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  const resolvedSearch = await searchParams;
  const loc = locale === "en" ? "en" : "ar";

  const user = await getCurrentUser();
  if (user) {
    const fallback = user.role === "admin" ? `/${loc}/admin` : `/${loc}/account`;
    const nextPath =
      resolvedSearch.next && resolvedSearch.next.startsWith("/")
        ? resolvedSearch.next.startsWith(`/${loc}`)
          ? resolvedSearch.next
          : `/${loc}${resolvedSearch.next}`
        : fallback;
    redirect(nextPath);
  }

  return (
    <LoginClient
      locale={loc}
      nextPath={resolvedSearch.next ?? null}
    />
  );
}
