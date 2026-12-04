import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listMessages, listOrders } from "@/lib/store";
import { AccountClient } from "@/components/auth/AccountClient";

export const dynamic = "force-dynamic";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale === "en" ? "en" : "ar";

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${loc}/login?next=/${loc}/account`);
  }

  const orders = listOrders({ userId: user.id, phoneE164: user.phoneE164 });
  const messages = listMessages({
    userId: user.id,
    phoneE164: user.phoneE164,
  });

  return (
    <AccountClient
      locale={loc}
      initialUser={user}
      initialOrders={orders}
      initialMessages={messages}
    />
  );
}
