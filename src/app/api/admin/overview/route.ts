import { NextResponse } from "next/server";
import { PRODUCTS } from "@/data/catalog";
import { getCurrentUser, sanitizeUser } from "@/lib/auth";
import { getMessagingProviderStatus } from "@/lib/phone-messaging";
import {
  getMergedWorkshops,
  listMessages,
  listOrders,
  listUsers,
} from "@/lib/store";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = listUsers().map(sanitizeUser);
  const orders = listOrders();
  const messages = listMessages();
  const workshops = getMergedWorkshops();

  const totalGmvEgp = orders.reduce(
    (sum, order) =>
      order.status === "CANCELLED" ? sum : sum + order.totalFrontEgp,
    0,
  );
  const activeOrdersCount = orders.filter(
    (o) => o.status !== "DELIVERED" && o.status !== "CANCELLED",
  ).length;
  const verifiedWorkshopsCount = workshops.filter(
    (w) => w.isVerifiedSeal,
  ).length;

  return NextResponse.json({
    ok: true,
    kpis: {
      totalGmvEgp,
      activeOrdersCount,
      totalOrdersCount: orders.length,
      totalUsersCount: users.length,
      verifiedWorkshopsCount,
      totalWorkshopsCount: workshops.length,
      totalProductsCount: PRODUCTS.length,
      totalMessagesCount: messages.length,
    },
    users,
    orders,
    workshops,
    messages,
    diagnostics: getMessagingProviderStatus(),
  });
}
