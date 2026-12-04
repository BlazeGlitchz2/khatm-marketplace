"use client";

import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import type { SafeUser } from "@/lib/auth";
import type { StoreOrder, StorePhoneMessage } from "@/lib/store";
import { Bdi } from "@/components/Bdi";
import {
  CheckIcon,
  LogoutIcon,
  MessageSquareIcon,
  PhoneIcon,
  SendIcon,
  ShieldCheckIcon,
  SlidersIcon,
  StoreIcon,
  TruckIcon,
} from "@/components/Icons";

type AccountTab = "orders" | "messages" | "profile";

export function AccountClient({
  locale,
  initialUser,
  initialOrders,
  initialMessages,
}: {
  locale: "ar" | "en";
  initialUser: SafeUser;
  initialOrders: StoreOrder[];
  initialMessages: StorePhoneMessage[];
}) {
  const isAr = locale === "ar";
  const router = useRouter();
  const { refreshUser, logout } = useAuth();

  const [tab, setTab] = useState<AccountTab>("orders");
  const [user, setUser] = useState<SafeUser>(initialUser);
  const [messages, setMessages] = useState<StorePhoneMessage[]>(initialMessages);

  // Profile editor state
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [phoneInput, setPhoneInput] = useState(initialUser.phoneE164 ?? "");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Concierge reply composer
  const [inquiryBody, setInquiryBody] = useState("");
  const [inquiryChannel, setInquiryChannel] = useState<"whatsapp" | "sms">("whatsapp");
  const [sendingMsg, setSendingMsg] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setProfileErr(null);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone: phoneInput || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: SafeUser;
      };
      if (!res.ok || !data.ok || !data.user) {
        setProfileErr(data.error || "Update failed");
        return;
      }
      setUser(data.user);
      await refreshUser();
      setProfileMsg(isAr ? "تم تحديث بياناتك بنجاح." : "Profile saved.");
    } catch {
      setProfileErr(isAr ? "تعذر الحفظ حالياً." : "Unable to save right now.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendConcierge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryBody.trim()) return;
    setSendingMsg(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "concierge_inquiry",
          channel: inquiryChannel,
          body: inquiryBody,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        messages?: StorePhoneMessage[];
      };
      if (res.ok && data.ok && data.messages) {
        setMessages((prev) => [...data.messages!, ...prev]);
        setInquiryBody("");
      }
    } finally {
      setSendingMsg(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-[1160px] px-3 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Header Banner */}
      <section className="rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--accent-nile)] px-3 py-1 text-[11px] font-bold text-[#FFFFFF]">
                {user.role.toUpperCase()}
              </span>
              {user.phoneE164 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-sand)] px-3 py-1 text-xs font-semibold text-[var(--ink-obsidian)]">
                  <PhoneIcon size={13} />
                  <Bdi>{user.phoneE164}</Bdi>
                  {user.phoneVerified ? (
                    <CheckIcon size={13} className="text-[var(--status-olive)]" />
                  ) : null}
                </span>
              ) : null}
            </div>
            <h1
              className="mt-2.5 text-2xl font-bold text-[var(--ink-obsidian)] sm:text-3xl"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {user.fullName}
            </h1>
            <p className="mt-0.5 truncate text-xs text-[var(--ink-basalt)]">
              <Bdi>{user.email ?? user.phoneE164 ?? ""}</Bdi>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user.role === "admin" ? (
              <Link
                href="/admin"
                className="khatm-btn-primary inline-flex min-h-[44px] items-center gap-2 px-5 text-xs font-bold"
              >
                <SlidersIcon size={15} />
                <span>{isAr ? "لوحة الإدارة" : "Admin Console"}</span>
              </Link>
            ) : null}
            {user.role === "artisan" || user.role === "admin" ? (
              <Link
                href="/studio"
                className="khatm-btn-secondary inline-flex min-h-[44px] items-center gap-2 px-4 text-xs font-bold"
              >
                <StoreIcon size={15} />
                <span>{isAr ? "استوديو الورشة" : "Workshop Studio"}</span>
              </Link>
            ) : null}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-control)] px-4 text-xs font-bold text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
            >
              <LogoutIcon size={15} />
              <span>{isAr ? "خروج" : "Sign Out"}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex gap-2 overflow-x-auto no-scrollbar border-t border-[var(--border-stone)] pt-4">
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full px-4 text-xs font-bold ${
              tab === "orders"
                ? "bg-[var(--accent-nile)] text-[#FFFFFF]"
                : "bg-[var(--bg-sand)] text-[var(--ink-obsidian)]"
            }`}
          >
            <TruckIcon size={15} />
            <span>
              {isAr ? `طلباتي (${initialOrders.length})` : `My Orders (${initialOrders.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab("messages")}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full px-4 text-xs font-bold ${
              tab === "messages"
                ? "bg-[var(--accent-nile)] text-[#FFFFFF]"
                : "bg-[var(--bg-sand)] text-[var(--ink-obsidian)]"
            }`}
          >
            <MessageSquareIcon size={15} />
            <span>
              {isAr ? `رسائل الهاتف (${messages.length})` : `Phone Inbox (${messages.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab("profile")}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full px-4 text-xs font-bold ${
              tab === "profile"
                ? "bg-[var(--accent-nile)] text-[#FFFFFF]"
                : "bg-[var(--bg-sand)] text-[var(--ink-obsidian)]"
            }`}
          >
            <ShieldCheckIcon size={15} />
            <span>{isAr ? "البيانات والهاتف" : "Profile & Phone"}</span>
          </button>
        </div>
      </section>

      {/* Tab Contents */}
      <div className="mt-5">
        {tab === "orders" ? (
          initialOrders.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-8 text-center">
              <p className="text-sm font-bold text-[var(--ink-obsidian)]">
                {isAr ? "لا توجد طلبات مسجلة لهذا الحساب حتى الآن." : "No orders recorded yet."}
              </p>
              <Link
                href="/objects"
                className="khatm-btn-primary mt-4 inline-flex min-h-[44px] items-center px-6 text-xs font-bold"
              >
                {isAr ? "تصفح المقتنيات" : "Browse Marketplace"}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {initialOrders.map((order) => (
                <article
                  key={order.orderNumber}
                  className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="price-tabular text-sm font-bold text-[var(--ink-obsidian)]">
                      <Bdi>#{order.orderNumber}</Bdi>
                    </span>
                    <span className="rounded-full bg-[var(--bg-sand)] px-3 py-1 text-[11px] font-bold text-[var(--accent-nile)]">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[var(--ink-basalt)]">
                    {order.itemsSummaryAr}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-stone)] pt-3 text-xs">
                    <span className="text-[var(--ink-basalt)]">
                      {isAr ? order.governorateNameAr : order.governorateNameEn}
                    </span>
                    <span className="price-tabular font-bold text-[var(--ink-obsidian)]">
                      <Bdi>{order.totalDueNowEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : null}

        {tab === "messages" ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <form
              onSubmit={handleSendConcierge}
              className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 lg:col-span-5"
            >
              <h2 className="text-sm font-bold text-[var(--ink-obsidian)]">
                {isAr ? "مراسلة خدمة عملاء خَتم عبر الموبايل" : "Message KHATM Phone Concierge"}
              </h2>
              <p className="mt-1 text-xs text-[var(--ink-basalt)]">
                {isAr
                  ? "تصل رسالتك لإدارة المنصة مع رقمك المسجل للرد السريع عبر واتساب أو SMS."
                  : "Reaches KHATM ops directly linked to your mobile number for quick replies."}
              </p>

              <div className="mt-3 flex gap-2">
                {(["whatsapp", "sms"] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setInquiryChannel(ch)}
                    className={`min-h-[38px] flex-1 rounded-full border px-3 text-xs font-bold ${
                      inquiryChannel === ch
                        ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[#FFFFFF]"
                        : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-obsidian)]"
                    }`}
                  >
                    {ch === "whatsapp" ? "WhatsApp" : "SMS"}
                  </button>
                ))}
              </div>

              <textarea
                rows={4}
                required
                value={inquiryBody}
                onChange={(e) => setInquiryBody(e.target.value)}
                placeholder={
                  isAr
                    ? "اكتب استفسارك عن الطلب أو التفصيل..."
                    : "Ask about delivery, bespoke sizing, or workshop pickup..."
                }
                className="mt-3 w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] p-3.5 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] sm:text-sm"
              />

              <button
                type="submit"
                disabled={sendingMsg}
                className="khatm-btn-primary mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 text-xs font-bold disabled:opacity-60"
              >
                <SendIcon size={15} />
                <span>
                  {sendingMsg
                    ? isAr
                      ? "جارٍ الإرسال..."
                      : "Sending..."
                    : isAr
                      ? "إرسال إلى خَتم"
                      : "Send Message"}
                </span>
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {messages.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-6 text-center text-xs text-[var(--ink-basalt)]">
                  {isAr ? "لا توجد رسائل هاتفية مسجلة حتى الآن." : "No phone messages yet."}
                </div>
              ) : (
                messages.map((msg) => (
                  <article
                    key={msg.id}
                    className="rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            msg.direction === "inbound"
                              ? "bg-[var(--bg-sand)] text-[var(--ink-obsidian)]"
                              : "bg-[var(--accent-nile)] text-[#FFFFFF]"
                          }`}
                        >
                          {msg.direction === "inbound"
                            ? isAr
                              ? "منك"
                              : "You"
                            : isAr
                              ? "من خَتم"
                              : "From KHATM"}
                        </span>
                        <span className="font-semibold uppercase text-[var(--ink-basalt)]">
                          {msg.channel}
                        </span>
                      </div>
                      <span className="price-tabular text-[var(--ink-muted)]">
                        <Bdi>{new Date(msg.createdAt).toLocaleString(isAr ? "ar-EG" : "en-EG")}</Bdi>
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--ink-obsidian)]">
                      {msg.body}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        ) : null}

        {tab === "profile" ? (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-6"
          >
            <h2 className="text-base font-bold text-[var(--ink-obsidian)]">
              {isAr ? "تحديث الاسم ورقم الموبايل" : "Update Name & Phone"}
            </h2>
            {profileMsg ? (
              <p className="mt-3 rounded-xl bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[var(--status-olive)]">
                {profileMsg}
              </p>
            ) : null}
            {profileErr ? (
              <p className="mt-3 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[var(--status-crimson)]">
                {profileErr}
              </p>
            ) : null}

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="acct-name"
                  className="block text-xs font-bold text-[var(--ink-obsidian)]"
                >
                  {isAr ? "الاسم الكامل" : "Full Name"}
                </label>
                <input
                  id="acct-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-4 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="acct-phone"
                  className="block text-xs font-bold text-[var(--ink-obsidian)]"
                >
                  {isAr ? "رقم الموبايل المصري" : "Egyptian Mobile Number"}
                </label>
                <input
                  id="acct-phone"
                  type="tel"
                  inputMode="numeric"
                  dir="ltr"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="01012345678"
                  className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-4 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] sm:text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="khatm-btn-primary inline-flex min-h-[46px] items-center px-6 text-xs font-bold disabled:opacity-60"
              >
                {savingProfile
                  ? isAr
                    ? "جارٍ الحفظ..."
                    : "Saving..."
                  : isAr
                    ? "حفظ التغييرات"
                    : "Save Changes"}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
