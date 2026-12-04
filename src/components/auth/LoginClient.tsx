"use client";

import { useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { KhatmBrandMark } from "@/components/KhatmBrandMark";
import { Bdi } from "@/components/Bdi";
import {
  CheckIcon,
  EyeIcon,
  LockIcon,
  PhoneIcon,
  ShieldCheckIcon,
  StoreIcon,
  UserIcon,
  WhatsappIcon,
} from "@/components/Icons";

type AuthTab = "signin" | "register";
type SignInMethod = "otp" | "password";

export function LoginClient({
  locale,
  nextPath,
}: {
  locale: "ar" | "en";
  nextPath: string | null;
}) {
  const isAr = locale === "ar";
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [tab, setTab] = useState<AuthTab>("signin");
  const [method, setMethod] = useState<SignInMethod>("otp");

  // OTP state
  const [phone, setPhone] = useState("01012345678");
  const [channel, setChannel] = useState<"whatsapp" | "sms">("whatsapp");
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [sandboxCode, setSandboxCode] = useState<string | null>(null);
  const [sentDisplayPhone, setSentDisplayPhone] = useState<string | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Password login state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Register state
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<"buyer" | "artisan">("buyer");

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const navigateAfterAuth = async (role: string) => {
    await refreshUser();
    if (nextPath && nextPath.startsWith("/")) {
      const clean = nextPath.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
      router.push(clean);
      router.refresh();
      return;
    }
    if (role === "admin") {
      router.push("/admin");
    } else if (role === "artisan") {
      router.push("/studio");
    } else {
      router.push("/account");
    }
    router.refresh();
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          channel,
          purpose: "login",
          locale,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        phoneDisplay?: string;
        sandboxCode?: string;
      };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || (isAr ? "تعذر إرسال الرمز" : "Could not send code"));
        return;
      }
      setOtpSent(true);
      setOtpDigits(["", "", "", "", "", ""]);
      setSentDisplayPhone(data.phoneDisplay ?? phone);
      setSandboxCode(data.sandboxCode ?? null);
      setInfoMsg(
        isAr
          ? `تم إرسال رمز التحقق عبر ${channel === "whatsapp" ? "واتساب" : "SMS"}`
          : `Verification code sent via ${channel === "whatsapp" ? "WhatsApp" : "SMS"}`,
      );
      window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch {
      setErrorMsg(isAr ? "حدث خطأ في الشبكة" : "Network error");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join("");
    if (code.length !== 6) {
      setErrorMsg(isAr ? "أدخل الرمز المكون من 6 أرقام" : "Enter the 6-digit code");
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "otp_verify", phone, code }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: { role: string };
      };
      if (!res.ok || !data.ok || !data.user) {
        setErrorMsg(data.error || (isAr ? "الرمز غير صحيح" : "Incorrect code"));
        return;
      }
      await navigateAfterAuth(data.user.role);
    } catch {
      setErrorMsg(isAr ? "حدث خطأ في الاتصال" : "Connection error");
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "password",
          identifier,
          password,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: { role: string };
      };
      if (!res.ok || !data.ok || !data.user) {
        setErrorMsg(
          data.error ||
            (isAr ? "بيانات الدخول غير صحيحة" : "Invalid login credentials"),
        );
        return;
      }
      await navigateAfterAuth(data.user.role);
    } catch {
      setErrorMsg(isAr ? "حدث خطأ في الاتصال" : "Connection error");
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: regName,
          phone: regPhone,
          email: regEmail,
          password: regPassword,
          accountType: regRole,
          locale,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: { role: string };
      };
      if (!res.ok || !data.ok || !data.user) {
        setErrorMsg(
          data.error ||
            (isAr ? "تعذر إنشاء الحساب" : "Could not create account"),
        );
        return;
      }
      await navigateAfterAuth(data.user.role);
    } catch {
      setErrorMsg(isAr ? "حدث خطأ في الاتصال" : "Connection error");
    } finally {
      setBusy(false);
    }
  };

  const quickLogin = async (email: string, pass: string) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "password",
          identifier: email,
          password: pass,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: { role: string };
      };
      if (!res.ok || !data.ok || !data.user) {
        setErrorMsg(data.error || "Sign in failed");
        return;
      }
      await navigateAfterAuth(data.user.role);
    } finally {
      setBusy(false);
    }
  };

  const handleOtpDigitChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[idx] = "";
        return next;
      });
      return;
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split("");
      setOtpDigits([
        chars[0] ?? "",
        chars[1] ?? "",
        chars[2] ?? "",
        chars[3] ?? "",
        chars[4] ?? "",
        chars[5] ?? "",
      ]);
      const focusTarget = Math.min(5, chars.length);
      otpRefs.current[focusTarget]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[idx] = clean;
      return next;
    });
    if (idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const fillSandboxCode = () => {
    if (!sandboxCode) return;
    const chars = sandboxCode.slice(0, 6).split("");
    setOtpDigits([
      chars[0] ?? "",
      chars[1] ?? "",
      chars[2] ?? "",
      chars[3] ?? "",
      chars[4] ?? "",
      chars[5] ?? "",
    ]);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-3 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Desktop 5-col Heritage Editorial Panel */}
        <aside className="relative hidden overflow-hidden rounded-3xl bg-[var(--accent-nile)] text-[#FFFFFF] shadow-[var(--shadow-card)] lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
          <img
            src="/images/crafts/hero-tunis-pottery.webp"
            alt={isAr ? "خزف قرية تونس اليدوي" : "Hand-glazed Tunis pottery"}
            width={800}
            height={1000}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#1A3C4A]/90 via-[#1A3C4A]/78 to-[#122C37]/96"
          />

          <div className="relative z-10 p-8">
            <div className="inline-flex items-center gap-2.5 rounded-full bg-[#FFFFFF]/12 px-3.5 py-1.5 backdrop-blur-xs">
              <KhatmBrandMark size={24} />
              <span className="text-xs font-bold tracking-wide text-[#EAD1A4]">
                {isAr ? "منصة خَتم الموثقة" : "KHATM Verified Marketplace"}
              </span>
            </div>

            <h1
              className="mt-6 text-3xl font-bold leading-snug text-[#FFFFFF]"
              style={{
                fontFamily: isAr
                  ? "var(--font-display-ar), serif"
                  : "var(--font-display-en), serif",
              }}
            >
              {isAr
                ? "بوابة المقتنين والورش المصرية"
                : "Gateway for Collectors and Egyptian Workshops"}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#FFFFFF]/85">
              {isAr
                ? "حساب واحد لمتابعة طلباتك، تلقي إشعارات الموبايل المباشرة عبر واتساب وSMS، وإدارة متجر ورشتك على خَتم."
                : "One verified account to track insured deliveries, receive live Egyptian phone updates via WhatsApp or SMS, and run your workshop."}
            </p>
          </div>

          <div className="relative z-10 space-y-3 border-t border-[#FFFFFF]/15 bg-[#122C37]/65 p-8 backdrop-blur-xs">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-fustat)] text-[#FFFFFF]">
                <PhoneIcon size={14} />
              </span>
              <div>
                <p className="text-xs font-bold text-[#FFFFFF]">
                  {isAr ? "دخول فوري بالموبايل المصري" : "Instant Egyptian Mobile OTP"}
                </p>
                <p className="text-xs text-[#FFFFFF]/75">
                  {isAr
                    ? "أرقام 010 و011 و012 و015 عبر واتساب أو الرسائل النصية."
                    : "Supports 010, 011, 012, and 015 lines via WhatsApp or SMS."}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF]/15 text-[#EAD1A4]">
                <ShieldCheckIcon size={14} />
              </span>
              <div>
                <p className="text-xs font-bold text-[#FFFFFF]">
                  {isAr ? "حماية قانون 181 لسنة 2018" : "Egypt Law 181/2018 Protected"}
                </p>
                <p className="text-xs text-[#FFFFFF]/75">
                  {isAr
                    ? "جلسات مشفرة ومحمية بالكامل مع شفافية تسعير الورشة."
                    : "Encrypted sessions, transparent artisan pricing, and insured courier alerts."}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Clean Pure-White Auth Card (Desktop 7-col / Mobile full) */}
        <section className="rounded-3xl border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
            <div className="flex items-center gap-2.5">
              <KhatmBrandMark size={28} />
              <div>
                <h1
                  className="text-xl font-bold text-[var(--ink-obsidian)]"
                  style={{
                    fontFamily: isAr
                      ? "var(--font-display-ar), serif"
                      : "var(--font-display-en), serif",
                  }}
                >
                  {isAr ? "حسابك في خَتم" : "Your KHATM Account"}
                </h1>
                <p className="text-xs text-[var(--ink-basalt)]">
                  {isAr ? "دخول سريع بالموبايل أو كلمة المرور" : "Quick sign in with phone or password"}
                </p>
              </div>
            </div>
          </div>

          {/* Sign In / Create Account Tabs */}
          <div
            role="tablist"
            aria-label={isAr ? "خيارات الحساب" : "Account mode"}
            className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--bg-sand)] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "signin"}
              onClick={() => {
                setTab("signin");
                setErrorMsg(null);
              }}
              className={`min-h-[44px] rounded-xl px-4 text-sm font-bold transition-colors duration-150 ${
                tab === "signin"
                  ? "bg-[var(--bg-plaster)] text-[var(--ink-obsidian)] shadow-xs"
                  : "text-[var(--ink-basalt)] hover:text-[var(--ink-obsidian)]"
              }`}
            >
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "register"}
              onClick={() => {
                setTab("register");
                setErrorMsg(null);
              }}
              className={`min-h-[44px] rounded-xl px-4 text-sm font-bold transition-colors duration-150 ${
                tab === "register"
                  ? "bg-[var(--bg-plaster)] text-[var(--ink-obsidian)] shadow-xs"
                  : "text-[var(--ink-basalt)] hover:text-[var(--ink-obsidian)]"
              }`}
            >
              {isAr ? "حساب جديد" : "Create Account"}
            </button>
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-[var(--status-crimson)]/30 bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[var(--status-crimson)]"
            >
              {errorMsg}
            </div>
          ) : null}

          {infoMsg ? (
            <div
              role="status"
              className="mt-4 rounded-2xl border border-[var(--status-olive)]/30 bg-[#F0FDF4] px-4 py-3 text-sm font-medium text-[var(--status-olive)]"
            >
              {infoMsg}
            </div>
          ) : null}

          {tab === "signin" ? (
            <div className="mt-5">
              {/* Sign-in Method Switcher */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMethod("otp");
                    setErrorMsg(null);
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors duration-150 ${
                    method === "otp"
                      ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[#FFFFFF]"
                      : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                  }`}
                >
                  <PhoneIcon size={14} />
                  <span>{isAr ? "رمز الموبايل السريع" : "Phone OTP"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMethod("password");
                    setErrorMsg(null);
                  }}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors duration-150 ${
                    method === "password"
                      ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[#FFFFFF]"
                      : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-obsidian)] hover:bg-[var(--bg-sand)]"
                  }`}
                >
                  <LockIcon size={14} />
                  <span>{isAr ? "البريد أو كلمة المرور" : "Email / Password"}</span>
                </button>
              </div>

              {method === "otp" ? (
                !otpSent ? (
                  <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="otp-phone-input"
                        className="block text-xs font-bold text-[var(--ink-obsidian)]"
                      >
                        {isAr ? "رقم الموبايل المصري" : "Egyptian Mobile Number"}
                      </label>
                      <div
                        dir="ltr"
                        className="mt-1.5 flex items-center overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] focus-within:border-[var(--accent-nile)] focus-within:bg-[var(--bg-plaster)]"
                      >
                        <span className="border-e border-[var(--border-stone)] bg-[var(--bg-sand)] px-3.5 py-3 text-sm font-bold text-[var(--ink-obsidian)]">
                          <Bdi>+20</Bdi>
                        </span>
                        <input
                          id="otp-phone-input"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="01012345678"
                          className="min-h-[48px] min-w-0 w-full flex-1 bg-transparent px-3.5 text-base font-medium text-[var(--ink-obsidian)] outline-none placeholder:text-[var(--ink-muted)] sm:text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-bold text-[var(--ink-obsidian)]">
                        {isAr ? "قناة استلام الرمز" : "Delivery Channel"}
                      </span>
                      <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setChannel("whatsapp")}
                          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-bold transition-colors ${
                            channel === "whatsapp"
                              ? "border-[var(--status-olive)] bg-[#F0FDF4] text-[var(--status-olive)]"
                              : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-basalt)]"
                          }`}
                        >
                          <WhatsappIcon size={16} />
                          <span>{isAr ? "واتساب" : "WhatsApp"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setChannel("sms")}
                          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-bold transition-colors ${
                            channel === "sms"
                              ? "border-[var(--accent-nile)] bg-[var(--bg-sand)] text-[var(--accent-nile)]"
                              : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-basalt)]"
                          }`}
                        >
                          <PhoneIcon size={15} />
                          <span>{isAr ? "رسالة SMS" : "SMS Text"}</span>
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="khatm-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-6 text-sm font-bold disabled:opacity-60"
                    >
                      <span>
                        {busy
                          ? isAr
                            ? "جارٍ الإرسال..."
                            : "Sending..."
                          : isAr
                            ? "إرسال رمز التحقق (6 أرقام)"
                            : "Send 6-Digit Code"}
                      </span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-stone)] bg-[var(--bg-limestone)] px-4 py-3 text-xs">
                      <span className="font-medium text-[var(--ink-basalt)]">
                        {isAr ? "أدخل الرمز المرسل إلى" : "Enter code sent to"}{" "}
                        <strong className="text-[var(--ink-obsidian)]">
                          <Bdi>{sentDisplayPhone ?? phone}</Bdi>
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setSandboxCode(null);
                          setInfoMsg(null);
                        }}
                        className="font-bold text-[var(--accent-fustat-hover)] underline"
                      >
                        {isAr ? "تغيير الرقم" : "Change"}
                      </button>
                    </div>

                    {sandboxCode ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--accent-brass)]/45 bg-[#FFFBEB] px-4 py-2.5 text-xs">
                        <span className="font-semibold text-[var(--ink-obsidian)]">
                          {isAr ? "رمز المعاينة (Sandbox):" : "Sandbox OTP:"}{" "}
                          <strong className="price-tabular text-sm text-[var(--accent-fustat-hover)]">
                            <Bdi>{sandboxCode}</Bdi>
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={fillSandboxCode}
                          className="rounded-full bg-[var(--accent-nile)] px-3 py-1.5 text-[11px] font-bold text-[#FFFFFF]"
                        >
                          {isAr ? "ملء الرمز تلقائياً" : "Auto-fill"}
                        </button>
                      </div>
                    ) : null}

                    <div
                      dir="ltr"
                      className="grid grid-cols-6 gap-2"
                      aria-label={isAr ? "أرقام التحقق الستة" : "6-digit verification code"}
                    >
                      {otpDigits.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => {
                            otpRefs.current[idx] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          aria-label={`Digit ${idx + 1}`}
                          value={digit}
                          onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          className="price-tabular h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] text-center text-lg font-bold text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-fustat)] focus:bg-[var(--bg-plaster)]"
                        />
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="khatm-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 px-6 text-sm font-bold disabled:opacity-60"
                    >
                      <CheckIcon size={16} />
                      <span>
                        {busy
                          ? isAr
                            ? "جارٍ التحقق..."
                            : "Verifying..."
                          : isAr
                            ? "تأكيد والدخول"
                            : "Verify & Sign In"}
                      </span>
                    </button>
                  </form>
                )
              ) : (
                <form onSubmit={handlePasswordSignIn} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="login-identifier"
                      className="block text-xs font-bold text-[var(--ink-obsidian)]"
                    >
                      {isAr
                        ? "البريد الإلكتروني أو رقم الموبايل"
                        : "Email or Egyptian Phone"}
                    </label>
                    <input
                      id="login-identifier"
                      type="text"
                      required
                      dir="ltr"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="admin@khatm.eg / 01001112233"
                      className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-4 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] focus:bg-[var(--bg-plaster)] sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-bold text-[var(--ink-obsidian)]"
                    >
                      {isAr ? "كلمة المرور" : "Password"}
                    </label>
                    <div className="mt-1.5 flex items-center overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] focus-within:border-[var(--accent-nile)] focus-within:bg-[var(--bg-plaster)]">
                      <input
                        id="login-password"
                        type={showPass ? "text" : "password"}
                        required
                        dir="ltr"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="min-h-[48px] w-full bg-transparent px-4 text-base text-[var(--ink-obsidian)] outline-none sm:text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={isAr ? "إظهار كلمة المرور" : "Toggle password visibility"}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-[var(--ink-basalt)] hover:text-[var(--ink-obsidian)]"
                      >
                        <EyeIcon size={17} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="khatm-btn-primary inline-flex min-h-[48px] w-full items-center justify-center px-6 text-sm font-bold disabled:opacity-60"
                  >
                    {busy
                      ? isAr
                        ? "جارٍ الدخول..."
                        : "Signing in..."
                      : isAr
                        ? "تسجيل الدخول"
                        : "Sign In"}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handleRegister} className="mt-5 space-y-4">
              <div>
                <span className="block text-xs font-bold text-[var(--ink-obsidian)]">
                  {isAr ? "نوع الحساب" : "Account Type"}
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRegRole("buyer")}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-bold ${
                      regRole === "buyer"
                        ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[#FFFFFF]"
                        : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-obsidian)]"
                    }`}
                  >
                    <UserIcon size={15} />
                    <span>{isAr ? "مقتني ومشتري" : "Buyer / Collector"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole("artisan")}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-bold ${
                      regRole === "artisan"
                        ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[#FFFFFF]"
                        : "border-[var(--border-stone)] bg-[var(--bg-limestone)] text-[var(--ink-obsidian)]"
                    }`}
                  >
                    <StoreIcon size={15} />
                    <span>{isAr ? "صاحب ورشة وحرفي" : "Workshop / Artisan"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-bold text-[var(--ink-obsidian)]"
                  >
                    {isAr ? "الاسم الكامل" : "Full Name"}
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={isAr ? "أحمد محمود" : "Ahmed Mahmoud"}
                    className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-4 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] focus:bg-[var(--bg-plaster)] sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-xs font-bold text-[var(--ink-obsidian)]"
                  >
                    {isAr ? "الموبايل المصري (01X)" : "Egyptian Mobile (01X)"}
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="01012345678"
                    className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-4 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] focus:bg-[var(--bg-plaster)] sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-bold text-[var(--ink-obsidian)]"
                  >
                    {isAr ? "البريد الإلكتروني (اختياري)" : "Email (Optional)"}
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    dir="ltr"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-4 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] focus:bg-[var(--bg-plaster)] sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-pass"
                    className="block text-xs font-bold text-[var(--ink-obsidian)]"
                  >
                    {isAr ? "كلمة المرور (6 أحرف على الأقل)" : "Password (min 6 chars)"}
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    required
                    dir="ltr"
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-limestone)] px-4 text-base text-[var(--ink-obsidian)] outline-none focus:border-[var(--accent-nile)] focus:bg-[var(--bg-plaster)] sm:text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="khatm-btn-primary inline-flex min-h-[48px] w-full items-center justify-center px-6 text-sm font-bold disabled:opacity-60"
              >
                {busy
                  ? isAr
                    ? "جارٍ إنشاء الحساب..."
                    : "Creating account..."
                  : isAr
                    ? "إنشاء الحساب وتفعيل إشعارات الهاتف"
                    : "Create Account & Enable Phone Alerts"}
              </button>
            </form>
          )}

          {/* Compact Staging / Preview Accounts Bar */}
          <div className="mt-6 border-t border-[var(--border-stone)] pt-4">
            <p className="text-[11px] font-bold text-[var(--ink-basalt)]">
              {isAr
                ? "دخول سريع لحسابات المعاينة والاختبار:"
                : "Quick Preview Sign-In (Staging):"}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void quickLogin("admin@khatm.eg", "KhatmAdmin#2026")}
                className="min-h-[38px] rounded-full border border-[var(--accent-fustat)]/45 bg-[var(--accent-fustat)]/10 px-3.5 text-xs font-bold text-[var(--accent-fustat-hover)] transition-colors hover:bg-[var(--accent-fustat)] hover:text-[#FFFFFF]"
              >
                {isAr ? "دخول الإدارة (Admin)" : "Admin Console"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void quickLogin("qarun@khatm.eg", "Artisan#2026")}
                className="min-h-[38px] rounded-full border border-[var(--border-stone)] bg-[var(--bg-limestone)] px-3.5 text-xs font-semibold text-[var(--ink-obsidian)] transition-colors hover:bg-[var(--bg-sand)]"
              >
                {isAr ? "ورشة قارون (حرفي)" : "Artisan (Qarun)"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void quickLogin("sara@khatm.eg", "Buyer#2026")}
                className="min-h-[38px] rounded-full border border-[var(--border-stone)] bg-[var(--bg-limestone)] px-3.5 text-xs font-semibold text-[var(--ink-obsidian)] transition-colors hover:bg-[var(--bg-sand)]"
              >
                {isAr ? "سارة (مقتنية)" : "Buyer (Sara)"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
