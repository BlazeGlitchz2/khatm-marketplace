import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { PRODUCTS } from "@/data/catalog";
import { getCurrentUser, sanitizeUser } from "@/lib/auth";
import { getMessagingProviderStatus } from "@/lib/phone-messaging";
import {
  getMergedWorkshops,
  listMessages,
  listOrders,
  listUsers,
} from "@/lib/store";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { ShieldCheckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale === "en" ? "en" : "ar";
  const isAr = loc === "ar";

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect(`/${loc}/login?next=/${loc}/admin`);
  }

  if (currentUser.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <div className="rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-7 text-center shadow-[var(--shadow-card)]">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[var(--status-crimson)]">
            <ShieldCheckIcon size={22} />
          </span>
          <h1
            className="mt-4 text-xl font-bold text-[var(--ink-obsidian)]"
            style={{
              fontFamily: isAr
                ? "var(--font-display-ar), serif"
                : "var(--font-display-en), serif",
            }}
          >
            {isAr ? "لوحة الإدارة مقصورة على المشرفين" : "Admin Access Required"}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--ink-basalt)]">
            {isAr
              ? "حسابك الحالي مسجل كـ "
              : "Your signed-in account holds role "}
            <strong>{currentUser.role}</strong>.{" "}
            {isAr
              ? "يرجى الدخول بحساب الإدارة للوصول إلى هذا القسم."
              : "Sign in with an Admin account to open operations."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/account"
              className="khatm-btn-primary inline-flex min-h-[44px] items-center px-5 text-xs font-bold"
            >
              {isAr ? "العودة لحسابي" : "Back to Account"}
            </Link>
            <Link
              href="/login"
              className="khatm-btn-secondary inline-flex min-h-[44px] items-center px-5 text-xs font-bold"
            >
              {isAr ? "تبديل الحساب" : "Switch Account"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const users = listUsers().map(sanitizeUser);
  const orders = listOrders();
  const messages = listMessages();
  const workshops = getMergedWorkshops();

  return (
    <AdminDashboardClient
      locale={loc}
      currentAdmin={currentUser}
      initialUsers={users}
      initialOrders={orders}
      initialWorkshops={workshops}
      initialMessages={messages}
      initialDiagnostics={getMessagingProviderStatus()}
      totalProductsCount={PRODUCTS.length}
    />
  );
}
