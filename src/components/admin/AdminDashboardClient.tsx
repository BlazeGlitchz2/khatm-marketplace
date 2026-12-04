"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { SafeUser } from "@/lib/auth";
import {
  MESSAGE_TEMPLATES,
  type MessageChannel,
  type MessageTemplateKind,
  type MessagingProviderDiagnostics,
} from "@/lib/phone-messaging";
import type {
  OrderStatus,
  StoreOrder,
  StorePhoneMessage,
  UserRole,
} from "@/lib/store";
import type { WorkshopProfile } from "@/data/catalog";
import { Bdi } from "@/components/Bdi";
import {
  ChartIcon,
  CheckIcon,
  MessageSquareIcon,
  PhoneIcon,
  SearchIcon,
  SendIcon,
  ShieldCheckIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
  WhatsappIcon,
} from "@/components/Icons";

type AdminTab = "orders" | "messaging" | "users" | "workshops" | "gateways";

type MergedWorkshop = WorkshopProfile & {
  kycStatus: "verified" | "pending" | "paused";
  updatedAt: string | null;
};

const ORDER_STATUS_OPTIONS: Array<{
  value: OrderStatus;
  ar: string;
  en: string;
}> = [
  { value: "PENDING_CONFIRMATION", ar: "قيد المراجعة", en: "Pending Review" },
  {
    value: "PENDING_WA_CONFIRMATION",
    ar: "بانتظار تأكيد واتساب",
    en: "Pending WhatsApp",
  },
  {
    value: "AWAITING_20PCT_DEPOSIT",
    ar: "بانتظار عربون 20%",
    en: "Awaiting 20% Deposit",
  },
  {
    value: "CONFIRMED_FOR_DISPATCH",
    ar: "مؤكد وجاهز للتجهيز",
    en: "Confirmed for Dispatch",
  },
  { value: "SHIPPED", ar: "تم الشحن", en: "Shipped" },
  { value: "DELIVERED", ar: "تم التسليم", en: "Delivered" },
  { value: "CANCELLED", ar: "ملغي", en: "Cancelled" },
];

export function AdminDashboardClient({
  locale,
  currentAdmin,
  initialUsers,
  initialOrders,
  initialWorkshops,
  initialMessages,
  initialDiagnostics,
  totalProductsCount,
}: {
  locale: "ar" | "en";
  currentAdmin: SafeUser;
  initialUsers: SafeUser[];
  initialOrders: StoreOrder[];
  initialWorkshops: MergedWorkshop[];
  initialMessages: StorePhoneMessage[];
  initialDiagnostics: MessagingProviderDiagnostics;
  totalProductsCount: number;
}) {
  const isAr = locale === "ar";
  const [tab, setTab] = useState<AdminTab>("orders");

  const [users, setUsers] = useState<SafeUser[]>(initialUsers);
  const [orders, setOrders] = useState<StoreOrder[]>(initialOrders);
  const [workshops, setWorkshops] = useState<MergedWorkshop[]>(initialWorkshops);
  const [messages, setMessages] = useState<StorePhoneMessage[]>(initialMessages);

  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null,
  );
  const [notifyOnOrderUpdate, setNotifyOnOrderUpdate] = useState(true);
  const [userSearch, setUserSearch] = useState("");

  // Phone messaging composer state
  const [msgMode, setMsgMode] = useState<
    "direct" | "broadcast_buyers" | "broadcast_artisans"
  >("direct");
  const [msgChannel, setMsgChannel] = useState<MessageChannel>("whatsapp");
  const [msgTemplate, setMsgTemplate] =
    useState<MessageTemplateKind>("custom");
  const [msgPhone, setMsgPhone] = useState("01012345678");
  const [msgRecipientName, setMsgRecipientName] = useState("");
  const [msgOrderRef, setMsgOrderRef] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  const totalGmvEgp = useMemo(
    () =>
      orders.reduce(
        (sum, o) => (o.status === "CANCELLED" ? sum : sum + o.totalFrontEgp),
        0,
      ),
    [orders],
  );
  const activeOrdersCount = useMemo(
    () =>
      orders.filter((o) => o.status !== "DELIVERED" && o.status !== "CANCELLED")
        .length,
    [orders],
  );
  const verifiedWorkshopsCount = useMemo(
    () => workshops.filter((w) => w.isVerifiedSeal).length,
    [workshops],
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q) ||
        (u.phoneE164 ?? "").toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [users, userSearch]);

  const showToast = (kind: "ok" | "err", text: string) => {
    setToast({ kind, text });
  };

  const handleOrderStatusChange = async (
    orderNumber: string,
    status: OrderStatus,
  ) => {
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderNumber)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            notifyPhone: notifyOnOrderUpdate,
            channel: "whatsapp",
          }),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        order?: StoreOrder;
        message?: StorePhoneMessage | null;
      };
      if (!res.ok || !data.ok || !data.order) {
        showToast("err", data.error || "Order update failed");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? data.order! : o)),
      );
      if (data.message) {
        setMessages((prev) => [data.message!, ...prev]);
      }
      showToast(
        "ok",
        isAr
          ? `تم تحديث الطلب ${orderNumber}${data.message ? " وإرسال إشعار الهاتف" : ""}`
          : `Updated order ${orderNumber}${data.message ? " + phone alert sent" : ""}`,
      );
    } catch {
      showToast("err", "Network error updating order");
    }
  };

  const handleUserUpdate = async (
    userId: string,
    patch: { role?: UserRole; status?: "active" | "suspended" },
  ) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: SafeUser;
      };
      if (!res.ok || !data.ok || !data.user) {
        showToast("err", data.error || "User update failed");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === userId ? data.user! : u)));
      showToast(
        "ok",
        isAr ? "تم تحديث صلاحية الحساب" : "Account updated",
      );
    } catch {
      showToast("err", "Network error updating user");
    }
  };

  const handleWorkshopToggle = async (w: MergedWorkshop) => {
    const nextVerified = !w.isVerifiedSeal;
    const nextKyc = nextVerified ? "verified" : "pending";
    try {
      const res = await fetch(
        `/api/admin/workshops/${encodeURIComponent(w.slug)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            isVerifiedSeal: nextVerified,
            kycStatus: nextKyc,
            notifyWorkshop: true,
          }),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        workshop?: MergedWorkshop;
      };
      if (!res.ok || !data.ok || !data.workshop) {
        showToast("err", data.error || "Workshop update failed");
        return;
      }
      setWorkshops((prev) =>
        prev.map((item) => (item.slug === w.slug ? data.workshop! : item)),
      );
      showToast(
        "ok",
        isAr
          ? `تم تحديث ختم التوثيق لـ ${w.nameAr}`
          : `Updated seal status for ${w.nameEn}`,
      );
    } catch {
      showToast("err", "Network error updating workshop");
    }
  };

  const applyTemplate = (kind: MessageTemplateKind) => {
    setMsgTemplate(kind);
    const found = MESSAGE_TEMPLATES.find((t) => t.kind === kind);
    if (!found) return;
    if (kind === "custom") return;
    const raw = isAr ? found.bodyAr : found.bodyEn;
    setMsgBody(
      raw.replace("#ORDER#", msgOrderRef.trim() || "KHM-482910"),
    );
  };

  const handleSendPhoneMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingMsg(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: msgMode,
          phone: msgMode === "direct" ? msgPhone : undefined,
          recipientName: msgMode === "direct" ? msgRecipientName : undefined,
          channel: msgChannel,
          templateKind: msgTemplate,
          orderNumber: msgOrderRef || undefined,
          body: msgBody,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        sentCount?: number;
        messages?: StorePhoneMessage[];
      };
      if (!res.ok || !data.ok || !data.messages) {
        showToast("err", data.error || "Failed to send message");
        return;
      }
      setMessages((prev) => [...data.messages!, ...prev]);
      setMsgBody("");
      showToast(
        "ok",
        isAr
          ? `تم إرسال وتسجيل ${data.sentCount ?? 1} رسالة هاتف بنجاح`
          : `Sent & logged ${data.sentCount ?? 1} phone message(s)`,
      );
    } catch {
      showToast("err", "Network error sending message");
    } finally {
      setSendingMsg(false);
    }
  };

  const jumpToPhoneMessage = (phone: string, name: string, orderRef = "") => {
    setMsgMode("direct");
    setMsgPhone(phone);
    setMsgRecipientName(name);
    if (orderRef) setMsgOrderRef(orderRef);
    setTab("messaging");
  };

  return (
    <div className="mx-auto max-w-[1360px] px-3 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Admin Top Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--border-stone)] bg-[var(--accent-nile)] p-5 text-[#FFFFFF] shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:p-7">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF]/14 px-3 py-1 text-[11px] font-bold text-[#EAD1A4]">
            <ShieldCheckIcon size={13} />
            <span>{isAr ? "مركز إدارة منصة خَتم" : "KHATM Admin Operations"}</span>
          </span>
          <h1
            className="mt-2 text-2xl font-bold sm:text-3xl"
            style={{
              fontFamily: isAr
                ? "var(--font-display-ar), serif"
                : "var(--font-display-en), serif",
            }}
          >
            {isAr ? "لوحة التحكم والمراسلات الهاتفية" : "Marketplace & Phone Ops Console"}
          </h1>
          <p className="mt-1 text-xs text-[#FFFFFF]/80">
            {isAr ? "المشرف النشط:" : "Signed in as:"}{" "}
            <strong>{currentAdmin.fullName}</strong> (<Bdi>{currentAdmin.email}</Bdi>)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("messaging")}
            className="khatm-btn-primary inline-flex min-h-[42px] items-center gap-2 px-4 text-xs font-bold"
          >
            <PhoneIcon size={15} />
            <span>{isAr ? "إرسال رسالة هاتف" : "New Phone Message"}</span>
          </button>
          <Link
            href="/account"
            className="inline-flex min-h-[42px] items-center rounded-full border border-[#FFFFFF]/30 px-4 text-xs font-bold text-[#FFFFFF] hover:bg-[#FFFFFF]/10"
          >
            {isAr ? "حسابي" : "My Account"}
          </Link>
        </div>
      </div>

      {toast ? (
        <div
          role="status"
          className={`mt-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-bold ${
            toast.kind === "ok"
              ? "border-[var(--status-olive)]/35 bg-[#F0FDF4] text-[var(--status-olive)]"
              : "border-[var(--status-crimson)]/35 bg-[#FEF2F2] text-[var(--status-crimson)]"
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="underline"
          >
            {isAr ? "إغلاق" : "Dismiss"}
          </button>
        </div>
      ) : null}

      {/* 4 KPI Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-[var(--ink-basalt)]">
            {isAr ? "إجمالي المبيعات المحمية" : "Protected GMV"}
          </p>
          <p className="price-tabular mt-1.5 text-xl font-bold text-[var(--ink-obsidian)] sm:text-2xl">
            <Bdi>{totalGmvEgp.toLocaleString("en-US")}</Bdi>{" "}
            <span className="text-xs font-semibold text-[var(--ink-basalt)]">
              {isAr ? "ج.م" : "EGP"}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-[var(--ink-basalt)]">
            {isAr ? "الطلبات النشطة / الكل" : "Active / Total Orders"}
          </p>
          <p className="price-tabular mt-1.5 text-xl font-bold text-[var(--ink-obsidian)] sm:text-2xl">
            <Bdi>
              {activeOrdersCount} / {orders.length}
            </Bdi>
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-[var(--ink-basalt)]">
            {isAr ? "المستخدمون والورش الموثقة" : "Users & Verified Studios"}
          </p>
          <p className="price-tabular mt-1.5 text-xl font-bold text-[var(--ink-obsidian)] sm:text-2xl">
            <Bdi>
              {users.length} · {verifiedWorkshopsCount}/{workshops.length}
            </Bdi>
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-xs">
          <p className="text-[11px] font-semibold text-[var(--ink-basalt)]">
            {isAr ? "رسائل الهاتف (WhatsApp/SMS)" : "Phone Messages Log"}
          </p>
          <p className="price-tabular mt-1.5 text-xl font-bold text-[var(--accent-fustat-hover)] sm:text-2xl">
            <Bdi>{messages.length}</Bdi>
          </p>
        </div>
      </div>

      {/* Scrollable Tabs Bar (Clean on 390px & Desktop) */}
      <div
        role="tablist"
        aria-label={isAr ? "أقسام لوحة الإدارة" : "Admin sections"}
        className="mt-6 flex gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {(
          [
            {
              id: "orders",
              label: isAr ? `الطلبات (${orders.length})` : `Orders (${orders.length})`,
              Icon: TruckIcon,
            },
            {
              id: "messaging",
              label: isAr
                ? `رسائل الهاتف (${messages.length})`
                : `Phone Messaging (${messages.length})`,
              Icon: MessageSquareIcon,
            },
            {
              id: "users",
              label: isAr ? `المستخدمون (${users.length})` : `Users (${users.length})`,
              Icon: UsersIcon,
            },
            {
              id: "workshops",
              label: isAr
                ? `الورش والمنتجات (${totalProductsCount})`
                : `Workshops (${workshops.length})`,
              Icon: StoreIcon,
            },
            {
              id: "gateways",
              label: isAr ? "الربط و Vercel" : "Gateways & Vercel",
              Icon: ChartIcon,
            },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors ${
              tab === id
                ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[#FFFFFF]"
                : "border-[var(--border-stone)] bg-[var(--bg-plaster)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
            }`}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: ORDERS */}
      {tab === "orders" ? (
        <section className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] px-4 py-3 text-xs">
            <label className="inline-flex items-center gap-2 font-semibold text-[var(--ink-obsidian)]">
              <input
                type="checkbox"
                checked={notifyOnOrderUpdate}
                onChange={(e) => setNotifyOnOrderUpdate(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              <span>
                {isAr
                  ? "إرسال رسالة واتساب للموبايل تلقائياً عند تغيير حالة أي طلب"
                  : "Auto-send WhatsApp alert to customer mobile on status change"}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {orders.map((order) => (
              <article
                key={order.orderNumber}
                className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="price-tabular text-sm font-bold text-[var(--ink-obsidian)]">
                      <Bdi>#{order.orderNumber}</Bdi> · {order.customerName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-basalt)]">
                      <Bdi>{order.mobileE164}</Bdi> ·{" "}
                      {isAr ? order.governorateNameAr : order.governorateNameEn}
                    </p>
                  </div>
                  <p className="price-tabular text-sm font-bold text-[var(--accent-fustat-hover)]">
                    <Bdi>{order.totalDueNowEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                  </p>
                </div>

                <p className="mt-2 rounded-xl bg-[var(--bg-limestone)] px-3 py-2 text-xs text-[var(--ink-obsidian)]">
                  {order.itemsSummaryAr}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Order status for ${order.orderNumber}`}
                    value={order.status}
                    onChange={(e) =>
                      void handleOrderStatusChange(
                        order.orderNumber,
                        e.target.value as OrderStatus,
                      )
                    }
                    className="min-h-[42px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-3 text-base font-semibold text-[var(--ink-obsidian)] sm:text-xs"
                  >
                    {ORDER_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isAr ? opt.ar : opt.en}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      jumpToPhoneMessage(
                        order.mobileE164,
                        order.customerName,
                        order.orderNumber,
                      )
                    }
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-sand)] px-3.5 text-xs font-bold text-[var(--ink-obsidian)] hover:border-[var(--accent-nile)]"
                  >
                    <PhoneIcon size={14} />
                    <span>{isAr ? "مراسلة" : "Message"}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* TAB 2: PHONE MESSAGING CENTER */}
      {tab === "messaging" ? (
        <section className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleSendPhoneMessage}
            className="rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="text-base font-bold text-[var(--ink-obsidian)]">
              {isAr
                ? "إرسال رسالة لموبايل مصري (WhatsApp / SMS)"
                : "Send Egyptian Phone Message"}
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-basalt)]">
              {initialDiagnostics.sandboxMode
                ? isAr
                  ? "وضع المعاينة نشط: تُسجّل كل الرسائل مع رابط واتساب مباشر، وعند وضع مفاتيح Meta/Twilio في Vercel تُرسل تلقائياً."
                  : "Sandbox mode active: logs messages + wa.me link; add Meta/Twilio env vars on Vercel for live carrier delivery."
                : isAr
                  ? "بوابة الإرسال الفعلي متصلة."
                  : "Live messaging gateway connected."}
            </p>

            {/* Target Mode */}
            <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--bg-sand)] p-1">
              {(
                [
                  { id: "direct", label: isAr ? "رقم محدد" : "Direct" },
                  {
                    id: "broadcast_buyers",
                    label: isAr ? "كل المشترين" : "All Buyers",
                  },
                  {
                    id: "broadcast_artisans",
                    label: isAr ? "كل الورش" : "All Studios",
                  },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMsgMode(m.id)}
                  className={`min-h-[38px] rounded-xl px-2 text-[11px] font-bold ${
                    msgMode === m.id
                      ? "bg-[var(--bg-plaster)] text-[var(--ink-obsidian)] shadow-xs"
                      : "text-[var(--ink-basalt)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Channel */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMsgChannel("whatsapp")}
                className={`flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border text-xs font-bold ${
                  msgChannel === "whatsapp"
                    ? "border-[var(--status-olive)] bg-[#F0FDF4] text-[var(--status-olive)]"
                    : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-basalt)]"
                }`}
              >
                <WhatsappIcon size={16} />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => setMsgChannel("sms")}
                className={`flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border text-xs font-bold ${
                  msgChannel === "sms"
                    ? "border-[var(--accent-nile)] bg-[var(--bg-sand)] text-[var(--accent-nile)]"
                    : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-basalt)]"
                }`}
              >
                <PhoneIcon size={15} />
                <span>SMS</span>
              </button>
            </div>

            {msgMode === "direct" ? (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="msg-phone-input"
                    className="block text-[11px] font-bold text-[var(--ink-obsidian)]"
                  >
                    {isAr ? "رقم الموبايل (01X)" : "Mobile Number (01X)"}
                  </label>
                  <input
                    id="msg-phone-input"
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    value={msgPhone}
                    onChange={(e) => setMsgPhone(e.target.value)}
                    placeholder="01012345678"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-3 text-base text-[var(--ink-obsidian)] sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="msg-order-input"
                    className="block text-[11px] font-bold text-[var(--ink-obsidian)]"
                  >
                    {isAr ? "رقم الطلب (اختياري)" : "Order # (Optional)"}
                  </label>
                  <input
                    id="msg-order-input"
                    type="text"
                    dir="ltr"
                    value={msgOrderRef}
                    onChange={(e) => setMsgOrderRef(e.target.value)}
                    placeholder="KHM-482910"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-3 text-base text-[var(--ink-obsidian)] sm:text-sm"
                  />
                </div>
              </div>
            ) : null}

            {/* Quick Template Pills */}
            <div className="mt-3">
              <span className="block text-[11px] font-bold text-[var(--ink-obsidian)]">
                {isAr ? "قوالب رسائل جاهزة:" : "Quick Templates:"}
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {MESSAGE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.kind}
                    type="button"
                    onClick={() => applyTemplate(tpl.kind)}
                    className={`min-h-[32px] rounded-full border px-2.5 text-[11px] font-semibold ${
                      msgTemplate === tpl.kind
                        ? "border-[var(--accent-fustat)] bg-[var(--accent-fustat)] text-[#FFFFFF]"
                        : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-obsidian)]"
                    }`}
                  >
                    {isAr ? tpl.labelAr : tpl.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor="msg-body-input"
                className="block text-[11px] font-bold text-[var(--ink-obsidian)]"
              >
                {isAr ? "نص الرسالة" : "Message Body"}
              </label>
              <textarea
                id="msg-body-input"
                rows={4}
                required
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder={
                  isAr
                    ? "اكتب الرسالة التي ستصل للمستلم..."
                    : "Write the WhatsApp or SMS message..."
                }
                className="mt-1 w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] p-3 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={sendingMsg}
              className="khatm-btn-primary mt-3 inline-flex min-h-[46px] w-full items-center justify-center gap-2 text-xs font-bold disabled:opacity-60"
            >
              <SendIcon size={15} />
              <span>
                {sendingMsg
                  ? isAr
                    ? "جارٍ الإرسال..."
                    : "Dispatching..."
                  : isAr
                    ? "إرسال وتسجيل الرسالة"
                    : "Send & Log Message"}
              </span>
            </button>
          </form>

          {/* Messages Log */}
          <div className="space-y-3 lg:col-span-7">
            {messages.map((msg) => (
              <article
                key={msg.id}
                className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[var(--ink-obsidian)]">
                      <Bdi>{msg.recipientName}</Bdi>
                    </span>
                    <span className="rounded-full bg-[var(--bg-sand)] px-2.5 py-0.5 font-semibold text-[var(--ink-obsidian)]">
                      <Bdi>{msg.recipientPhoneE164}</Bdi>
                    </span>
                    <span className="rounded-full bg-[var(--accent-nile)] px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFFFFF]">
                      {msg.channel}
                    </span>
                    <span className="rounded-full border border-[var(--border-stone)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-basalt)]">
                      {msg.status} · {msg.provider}
                    </span>
                  </div>

                  <a
                    href={msg.waDeepLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#F0FDF4] px-3 text-[11px] font-bold text-[var(--status-olive)] hover:underline"
                  >
                    <WhatsappIcon size={13} />
                    <span>{isAr ? "فتح في واتساب" : "Open wa.me"}</span>
                  </a>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-obsidian)]">
                  {msg.body}
                </p>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--ink-muted)]">
                  <span>
                    {msg.orderNumber ? (
                      <Bdi>#{msg.orderNumber}</Bdi>
                    ) : (
                      msg.templateKind
                    )}
                  </span>
                  <span className="price-tabular">
                    <Bdi>
                      {new Date(msg.createdAt).toLocaleString(
                        isAr ? "ar-EG" : "en-EG",
                      )}
                    </Bdi>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* TAB 3: USERS & ROLES */}
      {tab === "users" ? (
        <section className="mt-4 space-y-3">
          <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] px-4 py-2">
            <SearchIcon size={16} className="text-[var(--ink-basalt)]" />
            <input
              type="search"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث بالاسم أو البريد أو رقم الموبايل..."
                  : "Search by name, email, phone, or role..."
              }
              className="min-h-[40px] w-full bg-transparent text-base text-[var(--ink-obsidian)] outline-none sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredUsers.map((u) => (
              <article
                key={u.id}
                className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[var(--ink-obsidian)]">
                      {u.fullName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-basalt)]">
                      <Bdi>{u.email ?? ""}</Bdi>
                      {u.email && u.phoneE164 ? " · " : ""}
                      <Bdi>{u.phoneE164 ?? ""}</Bdi>
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      u.status === "active"
                        ? "bg-[#F0FDF4] text-[var(--status-olive)]"
                        : "bg-[#FEF2F2] text-[var(--status-crimson)]"
                    }`}
                  >
                    {u.status === "active"
                      ? isAr
                        ? "نشط"
                        : "Active"
                      : isAr
                        ? "موقوف"
                        : "Suspended"}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Role for ${u.fullName}`}
                    value={u.role}
                    onChange={(e) =>
                      void handleUserUpdate(u.id, {
                        role: e.target.value as UserRole,
                      })
                    }
                    className="min-h-[40px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-3 text-base font-semibold text-[var(--ink-obsidian)] sm:text-xs"
                  >
                    <option value="buyer">buyer</option>
                    <option value="artisan">artisan</option>
                    <option value="curator">curator</option>
                    <option value="admin">admin</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      void handleUserUpdate(u.id, {
                        status: u.status === "active" ? "suspended" : "active",
                      })
                    }
                    className="min-h-[40px] rounded-xl border border-[var(--border-stone)] px-3 text-xs font-bold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                  >
                    {u.status === "active"
                      ? isAr
                        ? "إيقاف"
                        : "Suspend"
                      : isAr
                        ? "تفعيل"
                        : "Activate"}
                  </button>

                  {u.phoneE164 ? (
                    <button
                      type="button"
                      onClick={() =>
                        jumpToPhoneMessage(u.phoneE164!, u.fullName)
                      }
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--bg-sand)] px-3 text-xs font-bold text-[var(--accent-nile)]"
                    >
                      <PhoneIcon size={13} />
                      <span>{isAr ? "مراسلة" : "Message"}</span>
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* TAB 4: WORKSHOPS & CATALOG */}
      {tab === "workshops" ? (
        <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {workshops.map((w) => (
            <article
              key={w.slug}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <img
                  src={w.avatarImage}
                  alt={isAr ? w.nameAr : w.nameEn}
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[var(--ink-obsidian)]">
                    {isAr ? w.nameAr : w.nameEn}
                  </p>
                  <p className="truncate text-xs text-[var(--ink-basalt)]">
                    {isAr ? w.locationAr : w.locationEn}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-stone)] pt-3">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    w.isVerifiedSeal
                      ? "bg-[#F0FDF4] text-[var(--status-olive)]"
                      : "bg-[var(--bg-sand)] text-[var(--ink-basalt)]"
                  }`}
                >
                  <CheckIcon size={12} />
                  <span>
                    {w.isVerifiedSeal
                      ? isAr
                        ? "موثقة بختم"
                        : "Verified Seal"
                      : isAr
                        ? "قيد المراجعة"
                        : "Pending"}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => void handleWorkshopToggle(w)}
                  className="min-h-[38px] rounded-full border border-[var(--border-control)] px-3.5 text-xs font-bold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                >
                  {w.isVerifiedSeal
                    ? isAr
                      ? "تعليق الختم"
                      : "Revoke Seal"
                    : isAr
                      ? "منح ختم التوثيق"
                      : "Verify Workshop"}
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {/* TAB 5: GATEWAYS & VERCEL READINESS */}
      {tab === "gateways" ? (
        <section className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              name: "Meta WhatsApp Cloud API",
              envVars: "WHATSAPP_CLOUD_TOKEN, WHATSAPP_PHONE_NUMBER_ID",
              ready: initialDiagnostics.whatsappConfigured,
              noteAr:
                "عند عدم الضبط يعمل النظام بوضع المعاينة مع روابط wa.me جاهزة.",
              noteEn:
                "Runs cleanly in sandbox with instant wa.me links until tokens are added in Vercel.",
            },
            {
              name: "Twilio Egypt SMS",
              envVars: "TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER",
              ready: initialDiagnostics.twilioConfigured,
              noteAr: "لإرسال رسائل OTP وتحديثات الطلبات النصية للأرقام المصرية.",
              noteEn: "Optional SMS transport for Egyptian +20 01X OTP and alerts.",
            },
            {
              name: "Auth Session Secret",
              envVars: "KHATM_AUTH_SECRET, KHATM_ADMIN_PASSWORD",
              ready: initialDiagnostics.authSecretConfigured,
              noteAr: "يُفضّل تعيين مفتاح 32 بايت عشوائي في إعدادات Vercel.",
              noteEn: "Set a 32-byte random secret and production admin password in Vercel.",
            },
            {
              name: "Neon Serverless Postgres & Paymob",
              envVars: "DATABASE_URL, PAYMOB_SECRET_KEY, PAYMOB_HMAC_SECRET",
              ready:
                initialDiagnostics.databaseConfigured &&
                initialDiagnostics.paymobConfigured,
              noteAr: "قاعدة البيانات وبوابة الدفع المصرية للبيئة الإنتاجية.",
              noteEn: "Production Postgres persistence and live Paymob card/wallet webhooks.",
            },
          ].map((gw) => (
            <div
              key={gw.name}
              className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--ink-obsidian)]">
                  {gw.name}
                </h3>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                    gw.ready
                      ? "bg-[#F0FDF4] text-[var(--status-olive)]"
                      : "bg-[#FFFBEB] text-[var(--accent-fustat-hover)]"
                  }`}
                >
                  {gw.ready
                    ? isAr
                      ? "متصل"
                      : "Configured"
                    : isAr
                      ? "وضع المعاينة (Sandbox)"
                      : "Sandbox Ready"}
                </span>
              </div>
              <p className="mt-2 break-words rounded-xl bg-[var(--bg-limestone)] px-3 py-2 font-mono text-[11px] text-[var(--ink-basalt)]">
                <Bdi>{gw.envVars}</Bdi>
              </p>
              <p className="mt-2 text-xs text-[var(--ink-basalt)]">
                {isAr ? gw.noteAr : gw.noteEn}
              </p>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
