"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/components/cart/CartContext";
import { getProductBySlug } from "@/data/catalog";
import { EGYPT_GOVERNORATES } from "@/lib/egypt-governorates";
import { evaluateOrderRiskGate, type PaymentRailChoice } from "@/lib/pricing";
import { Bdi } from "@/components/Bdi";
import {
  BagIcon,
  CashIcon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  MapPinIcon,
  ShieldCheckIcon,
  TruckIcon,
  WalletIcon,
  WhatsappIcon,
} from "@/components/Icons";

interface OrderReceipt {
  orderNumber: string;
  status: string;
  governorate: {
    nameAr: string;
    nameEn: string;
    shippingEgp: number;
    etaAr: string;
    etaEn: string;
  };
  evaluation: ReturnType<typeof evaluateOrderRiskGate>;
}

type FieldKey = "fullName" | "mobile" | "street" | "art41";
type FieldErrors = Partial<Record<FieldKey, string>>;

const EGYPT_MOBILE_RE = /^01[0125][0-9]{8}$/;

const FIELD_IDS: Record<FieldKey, string> = {
  fullName: "checkout-name",
  mobile: "checkout-mobile",
  street: "checkout-street",
  art41: "checkout-art41",
};

function formatOrderStatus(status: string, isAr: boolean): string {
  switch (status) {
    case "PENDING_WA_CONFIRMATION":
      return isAr ? "بانتظار تأكيد واتساب" : "Awaiting WhatsApp confirmation";
    case "AWAITING_20PCT_DEPOSIT":
      return isAr ? "بانتظار مقدم 20%" : "Awaiting 20% deposit";
    case "CONFIRMED_FOR_DISPATCH":
      return isAr ? "مؤكد للتجهيز" : "Confirmed for dispatch";
    default:
      return status;
  }
}

function statusNextStep(status: string, isAr: boolean): string {
  switch (status) {
    case "PENDING_WA_CONFIRMATION":
      return isAr
        ? "سنرسل تأكيد واتساب بضغطة واحدة قبل أن تبدأ الورشة التغليف."
        : "We will send a one-tap WhatsApp confirmation before the workshop packs your order.";
    case "AWAITING_20PCT_DEPOSIT":
      return isAr
        ? "سنرسل رابط مقدم 20% عبر إنستاباي أو المحفظة، ويُسدد الباقي عند الاستلام."
        : "We will send a 20% deposit link via InstaPay or mobile wallet; the balance is due on delivery.";
    case "CONFIRMED_FOR_DISPATCH":
      return isAr
        ? "الورشة بدأت التغليف المزدوج، وستصلك بيانات تتبع بوسطة فور التسليم."
        : "The workshop has started double-box packing. Bosta tracking follows once handed over.";
    default:
      return isAr
        ? "سيصلك تحديث بحالة الطلب عبر القنوات الرسمية."
        : "Order status updates will follow through official channels.";
  }
}

export function CheckoutClient({ locale }: { locale: "ar" | "en" }) {
  const isAr = locale === "ar";
  const { items, subtotalEgp, hasBespokeItem, updateQuantity, clearCart } =
    useCart();

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [govCode, setGovCode] = useState("cairo");
  const initialGov = EGYPT_GOVERNORATES[0]!;
  const [districtId, setDistrictId] = useState(initialGov.districts[0]!.id);
  const [streetLandmark, setStreetLandmark] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [paymentChoice, setPaymentChoice] =
    useState<PaymentRailChoice>("prepaid_instapay");
  const [art41Accepted, setArt41Accepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [accountSavedNotice, setAccountSavedNotice] = useState(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const receiptHeadingRef = useRef<HTMLHeadingElement>(null);

  const selectedGov =
    EGYPT_GOVERNORATES.find((g) => g.code === govCode) ?? initialGov;

  const riskEvaluation = useMemo(
    () =>
      evaluateOrderRiskGate({
        itemsFrontPriceEgp: subtotalEgp,
        shippingEgp: selectedGov.shippingEgp,
        hasBespokeItem,
        paymentChoice,
      }),
    [subtotalEgp, selectedGov.shippingEgp, hasBespokeItem, paymentChoice],
  );

  const deliveryComplete =
    fullName.trim().length >= 3 &&
    EGYPT_MOBILE_RE.test(mobile.trim()) &&
    streetLandmark.trim().length >= 6;
  const activeStep = submitting ? 3 : deliveryComplete ? 2 : 1;
  const fieldErrorEntries = Object.entries(fieldErrors) as [FieldKey, string][];
  const hasErrors = fieldErrorEntries.length > 0 || Boolean(formError);

  const dueNowFormatted = riskEvaluation.payableNowEgp.toLocaleString("en-US");
  const finalTotalFormatted =
    riskEvaluation.finalOrderTotalEgp.toLocaleString("en-US");
  const payableOnDeliveryFormatted =
    riskEvaluation.payableOnDeliveryEgp.toLocaleString("en-US");
  const isDepositSplit =
    riskEvaluation.payableNowEgp > 0 &&
    riskEvaluation.payableOnDeliveryEgp > 0;
  const isPayOnDeliveryOnly =
    riskEvaluation.payableNowEgp === 0 &&
    riskEvaluation.payableOnDeliveryEgp > 0;

  useEffect(() => {
    if (paymentChoice === "cod" && !riskEvaluation.allowCod) {
      setPaymentChoice("prepaid_card_wallet");
    }
  }, [paymentChoice, riskEvaluation.allowCod]);

  useEffect(() => {
    if (!hasBespokeItem) {
      setFieldErrors((prev) => {
        if (!prev.art41) return prev;
        const next = { ...prev };
        delete next.art41;
        return next;
      });
    }
  }, [hasBespokeItem]);

  useEffect(() => {
    if (receipt) {
      receiptHeadingRef.current?.focus();
    }
  }, [receipt]);

  const handleGovChange = (nextCode: string) => {
    setGovCode(nextCode);
    const nextGov = EGYPT_GOVERNORATES.find((g) => g.code === nextCode);
    if (nextGov?.districts[0]) {
      setDistrictId(nextGov.districts[0].id);
    }
  };

  const clearFieldError = (key: FieldKey) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const focusErrorSummary = () => {
    window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
  };

  const validateFields = (): FieldErrors => {
    const next: FieldErrors = {};

    if (fullName.trim().length < 3) {
      next.fullName = isAr
        ? "يرجى إدخال الاسم الكامل (3 أحرف على الأقل)."
        : "Enter your full name (min 3 characters).";
    }
    if (!EGYPT_MOBILE_RE.test(mobile.trim())) {
      next.mobile = isAr
        ? "يرجى إدخال رقم موبايل مصري صحيح مكون من 11 رقماً يبدأ بـ 01."
        : "Enter a valid 11-digit Egyptian mobile number starting with 01.";
    }
    if (streetLandmark.trim().length < 6) {
      next.street = isAr
        ? "يرجى كتابة العنوان وأقرب علامة مميزة لتسهيل وصول المندوب."
        : "Enter street, building, and nearest landmark for the courier.";
    }
    if (hasBespokeItem && !art41Accepted) {
      next.art41 = isAr
        ? "يجب تأكيد إقرار المادة 41 الخاص بالقطع المفصلة بالطلب."
        : "You must acknowledge the Law 181/2018 Article 41 bespoke disclosure.";
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validateFields();
    setFieldErrors(nextErrors);
    setFormError(null);

    if (Object.keys(nextErrors).length > 0) {
      focusErrorSummary();
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobile: mobile.trim(),
          governorateCode: govCode,
          districtId,
          streetAndLandmark: streetLandmark.trim(),
          deliveryNote: deliveryNote.trim(),
          paymentChoice,
          art41BespokeAccepted: art41Accepted,
          marketingOptIn,
          items,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(
          data.error || (isAr ? "تعذر تأكيد الطلب." : "Could not place order."),
        );
        focusErrorSummary();
        return;
      }

      setReceipt({
        orderNumber: data.orderNumber,
        status: data.status,
        governorate: data.governorate,
        evaluation: data.evaluation,
      });
      clearCart();
    } catch {
      setFormError(
        isAr
          ? "حدث خطأ في الشبكة. يرجى المحاولة مرة أخرى."
          : "Network error while submitting order. Please try again.",
      );
      focusErrorSummary();
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass = (hasFieldError: boolean) =>
    `mt-1.5 min-h-[48px] w-full rounded-2xl border bg-[var(--bg-limestone)] px-3.5 text-base ${
      hasFieldError
        ? "border-[var(--status-crimson)]"
        : "border-[var(--border-control)]"
    }`;

  if (receipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 pb-[max(3rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="rounded-[20px] border border-[var(--status-olive)] bg-[var(--bg-plaster)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--status-olive)] px-3.5 py-1 text-xs font-semibold text-[#FFFFFF]">
            <CheckIcon size={14} />
            <span>{isAr ? "تم تسجيل الطلب بنجاح" : "Order Recorded"}</span>
          </div>

          <h1
            ref={receiptHeadingRef}
            tabIndex={-1}
            className="mt-4 text-2xl font-bold text-[var(--ink-obsidian)] outline-none sm:text-3xl"
            style={{
              fontFamily: isAr
                ? "var(--font-display-ar), serif"
                : "var(--font-display-en), serif",
            }}
          >
            {isAr ? "رقم الطلب:" : "Order Reference:"}{" "}
            <Bdi>{receipt.orderNumber}</Bdi>
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-basalt)]">
            {isAr ? "حالة التنفيذ:" : "Status:"}{" "}
            <strong className="text-[var(--ink-obsidian)]">
              {formatOrderStatus(receipt.status, isAr)}
            </strong>
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-basalt)]">
            {statusNextStep(receipt.status, isAr)}
          </p>

          <dl className="mt-6 space-y-2 border-y border-[var(--border-stone)] py-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-basalt)]">
                {isAr ? "التوصيل إلى" : "Shipping to"}
              </dt>
              <dd className="text-end font-semibold">
                {isAr ? receipt.governorate.nameAr : receipt.governorate.nameEn} (
                {isAr ? receipt.governorate.etaAr : receipt.governorate.etaEn})
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-basalt)]">
                {isAr ? "الإجمالي النهائي" : "Final Order Total"}
              </dt>
              <dd className="price-tabular font-bold">
                <Bdi>
                  {receipt.evaluation.finalOrderTotalEgp.toLocaleString("en-US")}
                </Bdi>{" "}
                {isAr ? "ج.م" : "EGP"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-basalt)]">
                {isAr ? "المستحق الآن (مسبق / مقدم)" : "Due Now (Prepaid / Deposit)"}
              </dt>
              <dd className="price-tabular font-semibold text-[var(--accent-fustat-hover)]">
                <Bdi>
                  {receipt.evaluation.payableNowEgp.toLocaleString("en-US")}
                </Bdi>{" "}
                {isAr ? "ج.م" : "EGP"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-basalt)]">
                {isAr ? "المستحق عند الاستلام" : "Due on Delivery"}
              </dt>
              <dd className="price-tabular font-semibold">
                <Bdi>
                  {receipt.evaluation.payableOnDeliveryEgp.toLocaleString("en-US")}
                </Bdi>{" "}
                {isAr ? "ج.م" : "EGP"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-sand)] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-obsidian)]">
              <WhatsappIcon size={16} className="text-[var(--status-olive)]" />
              <span>
                {isAr
                  ? "هل تود متابعة شحنتك برقم واتساب؟ (اختياري)"
                  : "Track your courier via 1-tap WhatsApp OTP? (Optional)"}
              </span>
            </p>
            {accountSavedNotice ? (
              <p className="mt-2 text-xs font-medium text-[var(--status-olive)]">
                {isAr
                  ? "سيتم ربط تتبع الطلب برقمك عند تفعيل بوابة واتساب الرسمية."
                  : "Tracking preference noted for WhatsApp utility updates."}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setAccountSavedNotice(true)}
                className="khatm-btn-secondary mt-3 min-h-[44px] px-4 text-xs font-semibold"
              >
                {isAr ? "تفعيل إشعارات تتبع بوسطة عبر واتساب" : "Enable WhatsApp Order Updates"}
              </button>
            )}
          </div>

          <Link
            href="/objects"
            className="khatm-btn-primary mt-6 inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
          >
            {isAr ? "العودة إلى المقتنيات" : "Continue Browsing Objects"}
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 pb-[max(3.5rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-8 text-center shadow-[var(--shadow-card)]">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-sand)] text-[var(--ink-basalt)]">
            <BagIcon size={24} />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-[var(--ink-obsidian)]">
            {isAr ? "حقيبتك فارغة حالياً" : "Your bag is currently empty"}
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-basalt)]">
            {isAr
              ? "أضف قطعة واحدة على الأقل للمتابعة إلى صفحة إتمام الطلب."
              : "Add at least one workshop piece before proceeding to checkout."}
          </p>
          <Link
            href="/objects"
            className="khatm-btn-primary mt-6 inline-flex min-h-[48px] items-center px-6 text-sm font-semibold"
          >
            {isAr ? "تصفّح المقتنيات أولاً" : "Browse Objects First"}
          </Link>
        </div>
      </div>
    );
  }

  const stepLabels = [
    isAr ? "بيانات التوصيل" : "Delivery details",
    isAr ? "وسيلة الدفع" : "Payment method",
    isAr ? "المراجعة والتأكيد" : "Review and confirm",
  ];
  const stepState = (index: number) => {
    const stepNumber = index + 1;
    if (stepNumber < activeStep) return "done" as const;
    if (stepNumber === activeStep) return "current" as const;
    return "upcoming" as const;
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 pb-[max(3rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[var(--border-stone)] pb-6">
        <h1
          className="text-2xl font-bold text-[var(--ink-obsidian)] sm:text-3xl"
          style={{
            fontFamily: isAr
              ? "var(--font-display-ar), serif"
              : "var(--font-display-en), serif",
          }}
        >
          {isAr ? "إتمام الطلب المباشر" : "Fast Guest Checkout"}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-basalt)]">
          {isAr
            ? "بدون تسجيل إجباري. خطوات واضحة وسعر نهائي شامل الحماية."
            : "No forced account. Clear steps and a final All-In Protected price."}
        </p>

        <ol className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          {stepLabels.map((label, index) => {
            const state = stepState(index);
            return (
              <li
                key={label}
                aria-current={state === "current" ? "step" : undefined}
                className="min-w-0"
              >
                <div
                  className={`h-1 rounded-full ${
                    state === "done"
                      ? "bg-[var(--status-olive)]"
                      : state === "current"
                        ? "bg-[var(--accent-nile)]"
                        : "bg-[var(--bg-linen)]"
                  }`}
                />
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`price-tabular inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                      state === "done"
                        ? "border-[var(--status-olive)] bg-[var(--status-olive)] text-[#FFFFFF]"
                        : state === "current"
                          ? "border-[var(--accent-nile)] bg-[var(--accent-nile)] text-[#FFFFFF]"
                          : "border-[var(--border-stone)] bg-[var(--bg-sand)] text-[var(--ink-basalt)]"
                    }`}
                  >
                    {state === "done" ? (
                      <CheckIcon size={14} />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </span>
                  <span
                    className={`min-w-0 text-xs font-semibold leading-snug ${
                      state === "upcoming"
                        ? "text-[var(--ink-basalt)]"
                        : "text-[var(--ink-obsidian)]"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="sr-only" aria-live="polite">
          {deliveryComplete
            ? isAr
              ? "بيانات التوصيل مكتملة. الخطوة التالية: وسيلة الدفع."
              : "Delivery details complete. Next step: payment method."
            : isAr
              ? "الخطوة الحالية: بيانات التوصيل."
              : "Current step: delivery details."}
        </p>
      </div>

      {hasErrors ? (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="checkout-error-title"
          className="mb-6 scroll-mt-24 rounded-[20px] border border-[var(--status-crimson)] bg-[var(--bg-plaster)] p-4 text-sm text-[var(--status-crimson)]"
        >
          <p id="checkout-error-title" className="font-semibold">
            {isAr ? "يرجى تصحيح الملاحظات التالية:" : "Please correct the following:"}
          </p>
          <ul className="mt-2 list-disc space-y-1 ps-5">
            {fieldErrorEntries.map(([key, message]) => (
              <li key={key}>
                <a
                  href={`#${FIELD_IDS[key]}`}
                  className="underline underline-offset-2"
                >
                  {message}
                </a>
              </li>
            ))}
            {formError ? <li>{formError}</li> : null}
          </ul>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={submitting}
          className="order-1 lg:col-span-7"
        >
          <fieldset
            disabled={submitting}
            className="m-0 min-w-0 space-y-5 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:p-7"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-stone)] pb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--ink-obsidian)]">
                <MapPinIcon size={18} className="text-[var(--accent-fustat-hover)]" />
                <span>{isAr ? "عنوان التوصيل (بدون تسجيل إجباري)" : "Delivery Details (Guest Default)"}</span>
              </h2>
              <span className="shrink-0 text-xs font-medium text-[var(--ink-basalt)]">
                {isAr ? "7 حقول فقط" : "7 Fields Only"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="scroll-mt-24">
                <label htmlFor="checkout-name" className="block text-sm font-semibold text-[var(--ink-obsidian)]">
                  {isAr ? "1. الاسم الكامل" : "1. Full Name"}
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearFieldError("fullName");
                  }}
                  placeholder={isAr ? "الاسم ثلاثي كما سيستلم الطرد" : "Your full name"}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? "checkout-name-error" : undefined}
                  className={fieldClass(Boolean(fieldErrors.fullName))}
                />
                {fieldErrors.fullName ? (
                  <p id="checkout-name-error" className="mt-1 text-xs font-semibold text-[var(--status-crimson)]">
                    {fieldErrors.fullName}
                  </p>
                ) : null}
              </div>

              <div className="scroll-mt-24">
                <label htmlFor="checkout-mobile" className="block text-sm font-semibold text-[var(--ink-obsidian)]">
                  {isAr ? "2. الموبايل المصري (01X)" : "2. Egyptian Mobile (01X)"}
                </label>
                <input
                  id="checkout-mobile"
                  type="tel"
                  required
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="tel"
                  enterKeyHint="next"
                  maxLength={11}
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value.replace(/\D/g, "").slice(0, 11));
                    clearFieldError("mobile");
                  }}
                  placeholder="01012345678"
                  aria-invalid={Boolean(fieldErrors.mobile)}
                  aria-describedby={
                    fieldErrors.mobile ? "checkout-mobile-error" : "checkout-mobile-hint"
                  }
                  className={fieldClass(Boolean(fieldErrors.mobile))}
                />
                {fieldErrors.mobile ? (
                  <p id="checkout-mobile-error" className="mt-1 text-xs font-semibold text-[var(--status-crimson)]">
                    {fieldErrors.mobile}
                  </p>
                ) : (
                  <p id="checkout-mobile-hint" className="mt-1 text-xs text-[var(--ink-basalt)]">
                    {isAr ? "11 رقماً، يبدأ بـ 010 أو 011 أو 012 أو 015." : "11 digits starting with 010, 011, 012, or 015."}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-gov" className="block text-sm font-semibold text-[var(--ink-obsidian)]">
                  {isAr ? "3. المحافظة" : "3. Governorate"}
                </label>
                <select
                  id="checkout-gov"
                  autoComplete="address-level1"
                  value={govCode}
                  onChange={(e) => handleGovChange(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[var(--border-control)] bg-[var(--bg-limestone)] px-3 text-base"
                >
                  {EGYPT_GOVERNORATES.map((g) => (
                    <option key={g.code} value={g.code}>
                      {isAr ? `${g.nameAr} (${g.shippingEgp} ج.م)` : `${g.nameEn} (${g.shippingEgp} EGP)`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="checkout-district" className="block text-sm font-semibold text-[var(--ink-obsidian)]">
                  {isAr ? "4. الحي أو المركز" : "4. District / Area"}
                </label>
                <select
                  id="checkout-district"
                  autoComplete="address-level2"
                  value={districtId}
                  onChange={(e) => setDistrictId(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[var(--border-control)] bg-[var(--bg-limestone)] px-3 text-base"
                >
                  {selectedGov.districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {isAr ? d.nameAr : d.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="scroll-mt-24">
              <label htmlFor="checkout-street" className="block text-sm font-semibold text-[var(--ink-obsidian)]">
                {isAr
                  ? "5. العنوان التفصيلي وأقرب علامة مميزة"
                  : "5. Street, Building & Nearest Landmark"}
              </label>
              <input
                id="checkout-street"
                type="text"
                required
                autoComplete="street-address"
                enterKeyHint="next"
                value={streetLandmark}
                onChange={(e) => {
                  setStreetLandmark(e.target.value);
                  clearFieldError("street");
                }}
                placeholder={
                  isAr
                    ? "مثال: 14 شارع البرازيل، الدور 3، بجوار صيدلية..."
                    : "Street, building number, floor, and nearest landmark"
                }
                aria-invalid={Boolean(fieldErrors.street)}
                aria-describedby={fieldErrors.street ? "checkout-street-error" : undefined}
                className={fieldClass(Boolean(fieldErrors.street))}
              />
              {fieldErrors.street ? (
                <p id="checkout-street-error" className="mt-1 text-xs font-semibold text-[var(--status-crimson)]">
                  {fieldErrors.street}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="checkout-note" className="block text-sm font-semibold text-[var(--ink-obsidian)]">
                {isAr ? "6. ملاحظة للمندوب (اختياري)" : "6. Courier Note (Optional)"}
              </label>
              <input
                id="checkout-note"
                type="text"
                autoComplete="off"
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder={
                  isAr
                    ? "مثال: الاتصال قبل الوصول بنصف ساعة"
                    : "Optional delivery time preference"
                }
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[var(--border-control)] bg-[var(--bg-limestone)] px-3.5 text-base"
              />
            </div>

            <fieldset className="min-w-0 border-t border-[var(--border-stone)] pt-5">
              <legend className="text-sm font-bold text-[var(--ink-obsidian)]">
                {isAr ? "7. اختر وسيلة الدفع" : "7. Select Payment Method"}
              </legend>

              {riskEvaluation.requiresDeposit ? (
                <p className="mt-2 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-sand)] p-3 text-xs leading-relaxed text-[var(--ink-basalt)]">
                  {isAr
                    ? "طلبات 1,500 ج.م أو أكثر والقطع المفصلة تتطلب مقدم 20% قبل بدء التنفيذ. الدفع المسبق الكامل يفي بالشرط، والدفع عند الاستلام يقسم المبلغ بين مقدم الآن والباقي عند التسليم."
                    : "Orders of 1,500 EGP or more and bespoke pieces require a 20% deposit before work begins. Full prepayment satisfies it. Cash on delivery splits the amount into a deposit now and the balance on delivery."}
                </p>
              ) : null}

              <div className="mt-3 space-y-2.5">
                <label
                  className={`flex min-h-[56px] items-start gap-3 rounded-[20px] border p-3.5 transition-colors duration-150 ${
                    paymentChoice === "prepaid_instapay"
                      ? "border-[var(--accent-nile)] bg-[var(--bg-sand)]"
                      : "border-[var(--border-control)] bg-[var(--bg-limestone)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentChoice"
                    value="prepaid_instapay"
                    checked={paymentChoice === "prepaid_instapay"}
                    onChange={() => setPaymentChoice("prepaid_instapay")}
                    className="mt-1 h-4 w-4 accent-[var(--accent-fustat)]"
                  />
                  <WalletIcon size={20} className="mt-0.5 shrink-0 text-[var(--accent-nile)]" />
                  <span className="flex-1 text-sm">
                    <strong className="flex flex-wrap items-center gap-2 text-[var(--ink-obsidian)]">
                      <span>
                        {isAr
                          ? "إنستاباي أو المحافظ الإلكترونية (فودافون / أورانج / اتصالات كاش)"
                          : "InstaPay or Mobile Wallet (Vodafone / Orange / e& Cash)"}
                      </span>
                      <span className="rounded-full bg-[var(--status-olive)] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF]">
                        {isAr ? "خصم 2% للطلبات +700 ج.م" : "2% off 700+ EGP"}
                      </span>
                    </strong>
                    <span className="mt-0.5 block text-xs text-[var(--ink-basalt)]">
                      {isAr
                        ? "تأكيد مباشر وخصم 2% للطلبات من 700 ج.م."
                        : "Instant confirmation and a 2% incentive on orders of 700 EGP or more."}
                    </span>
                  </span>
                </label>

                <label
                  className={`flex min-h-[56px] items-start gap-3 rounded-[20px] border p-3.5 transition-colors duration-150 ${
                    paymentChoice === "prepaid_card_wallet"
                      ? "border-[var(--accent-nile)] bg-[var(--bg-sand)]"
                      : "border-[var(--border-control)] bg-[var(--bg-limestone)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentChoice"
                    value="prepaid_card_wallet"
                    checked={paymentChoice === "prepaid_card_wallet"}
                    onChange={() => setPaymentChoice("prepaid_card_wallet")}
                    className="mt-1 h-4 w-4 accent-[var(--accent-fustat)]"
                  />
                  <CreditCardIcon size={20} className="mt-0.5 shrink-0 text-[var(--accent-nile)]" />
                  <span className="flex-1 text-sm">
                    <strong className="block text-[var(--ink-obsidian)]">
                      {isAr
                        ? "بطاقة بنكية (فيزا / ماستركارد / ميزة) عبر Paymob"
                        : "Bank Card / Meeza via Paymob Unified Checkout"}
                    </strong>
                    <span className="mt-0.5 block text-xs text-[var(--ink-basalt)]">
                      {isAr
                        ? "تسوية بالجنيه المصري داخل منظومة باي موب المرخصة من البنك المركزي."
                        : "Settled in EGP via CBE-licensed Paymob."}
                    </span>
                  </span>
                </label>

                <label
                  className={`flex min-h-[56px] items-start gap-3 rounded-[20px] border p-3.5 transition-colors duration-150 ${
                    paymentChoice === "cod"
                      ? "border-[var(--accent-nile)] bg-[var(--bg-sand)]"
                      : "border-[var(--border-control)] bg-[var(--bg-limestone)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentChoice"
                    value="cod"
                    disabled={!riskEvaluation.allowCod}
                    checked={paymentChoice === "cod"}
                    onChange={() => setPaymentChoice("cod")}
                    aria-describedby="checkout-cod-note"
                    className="mt-1 h-4 w-4 accent-[var(--accent-fustat)]"
                  />
                  <CashIcon size={20} className="mt-0.5 shrink-0 text-[var(--accent-nile)]" />
                  <span className="flex-1 text-sm">
                    <strong className="flex flex-wrap items-center gap-2 text-[var(--ink-obsidian)]">
                      <span>{isAr ? "الدفع عند الاستلام (COD)" : "Cash on Delivery (COD)"}</span>
                      {riskEvaluation.allowCod ? null : (
                        <span className="rounded-full bg-[var(--bg-sand)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--status-crimson)]">
                          {isAr ? "غير متاح لهذا الطلب" : "Not available for this order"}
                        </span>
                      )}
                    </strong>
                    <span
                      id="checkout-cod-note"
                      className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--ink-basalt)]"
                    >
                      <WhatsappIcon size={13} className="shrink-0 text-[var(--status-olive)]" />
                      <span>
                        {isAr
                          ? riskEvaluation.codAllowedReasonAr
                          : riskEvaluation.codAllowedReasonEn}
                      </span>
                    </span>
                  </span>
                </label>
              </div>

              {riskEvaluation.requiresWhatsappConfirmation ? (
                <p className="mt-3 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-sand)] p-3 text-xs leading-relaxed text-[var(--ink-basalt)]">
                  {isAr
                    ? "طلب الدفع عند الاستلام يبقى قيد التأكيد حتى تصلك رسالة واتساب بضغطة واحدة. الشحن يبدأ بعد التأكيد فقط."
                    : "Cash-on-delivery orders stay pending until a one-tap WhatsApp confirmation is sent. Dispatch begins only after confirmation."}
                </p>
              ) : null}
            </fieldset>

            {hasBespokeItem ? (
              <div id="checkout-art41" className="scroll-mt-24">
                <label
                  className={`flex items-start gap-3 rounded-[20px] border p-3.5 text-xs leading-relaxed ${
                    fieldErrors.art41
                      ? "border-[var(--status-crimson)] bg-[var(--bg-plaster)]"
                      : "border-[var(--accent-nile)] bg-[var(--bg-limestone)]"
                  }`}
                >
                  <input
                    type="checkbox"
                    required
                    checked={art41Accepted}
                    onChange={(e) => {
                      setArt41Accepted(e.target.checked);
                      clearFieldError("art41");
                    }}
                    aria-invalid={Boolean(fieldErrors.art41)}
                    aria-describedby={fieldErrors.art41 ? "checkout-art41-error" : undefined}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent-fustat)]"
                  />
                  <span>
                    {isAr
                      ? "أقر بأن السلة تضم قطعة تفصيل خاص بمواصفات مختارة ولا يسري عليها الاسترجاع لغير عيب وفق المادة 41 من القانون 181/2018، مع التزامي بدفع مقدم 20%."
                      : "I acknowledge this bag includes a custom Article 41 piece exempt from change-of-mind returns once production starts and requires a 20% deposit."}
                  </span>
                </label>
                {fieldErrors.art41 ? (
                  <p id="checkout-art41-error" className="mt-1 text-xs font-semibold text-[var(--status-crimson)]">
                    {fieldErrors.art41}
                  </p>
                ) : null}
              </div>
            ) : null}

            <label className="flex items-start gap-3 text-xs leading-relaxed text-[var(--ink-basalt)]">
              <input
                type="checkbox"
                name="marketingOptIn"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent-fustat)]"
              />
              <span>
                {isAr
                  ? "أوافق اختيارياً على استلام أخبار الإصدارات الموسمية عبر واتساب أو البريد وفق قانون حماية البيانات 151/2020."
                  : "Optional: send me seasonal workshop dispatches via WhatsApp or email under PDPL 151/2020."}
              </span>
            </label>

            <p className="border-t border-[var(--border-stone)] pt-4 text-xs leading-relaxed text-[var(--ink-basalt)]">
              {isAr
                ? "إفصاح المادة 37 (قانون 181/2018): منصة خَتم للتجارة الإلكترونية (تحت التأسيس) · سجل تجاري [قيد الإصدار] · بطاقة ضريبية [قيد الإصدار] · القاهرة، مصر · الخط الساخن لحماية المستهلك: 19588."
                : "Article 37 Disclosure (Law 181/2018): Khatm Commerce LLC (In Formation) · Commercial Register [Pending] · Tax Card [Pending] · Cairo, Egypt · Egypt CPA Hotline: 19588."}
            </p>

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="khatm-btn-primary flex min-h-[52px] w-full items-center justify-center gap-2 px-6 text-base font-semibold disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
                  />
                  <span>{isAr ? "جاري تسجيل الطلب..." : "Recording Order..."}</span>
                </>
              ) : isPayOnDeliveryOnly ? (
                <span>{isAr ? "تأكيد الطلب (الدفع عند الاستلام)" : "Confirm Order (Cash on Delivery)"}</span>
              ) : (
                <span>
                  {isAr ? "تأكيد الطلب" : "Confirm Order"} (
                  <Bdi>{dueNowFormatted}</Bdi> {isAr ? "ج.م" : "EGP"}
                  {isDepositSplit ? (isAr ? " مقدم" : " deposit") : ""})
                </span>
              )}
            </button>
          </fieldset>
        </form>

        <aside className="order-2 rounded-[20px] border border-[var(--border-stone)] bg-[var(--bg-plaster)] p-5 shadow-[var(--shadow-card)] sm:p-6 lg:sticky lg:top-6 lg:col-span-5 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--ink-obsidian)]">
                {isAr ? "ملخص المقتنيات" : "Order Summary"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-basalt)]">
                {isAr
                  ? "الأسعار تشمل عمولة الحرفي 10% واحتياطي الحماية. لا رسوم مخفية عند الدفع."
                  : "Prices include the 10% maker commission and protection buffer. No hidden checkout fees."}
              </p>
            </div>
            <span className="price-tabular shrink-0 rounded-full bg-[var(--bg-sand)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-obsidian)]">
              <Bdi>{items.length}</Bdi>
            </span>
          </div>

          <ul className="mt-4 divide-y divide-[var(--border-stone)]">
            {items.map((item) => {
              const p = getProductBySlug(item.slug);
              if (!p) return null;
              const title = isAr ? p.titleAr : p.titleEn;
              return (
                <li
                  key={`${item.slug}-${item.variantId}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={p.heroImage}
                      alt={title}
                      width={52}
                      height={65}
                      className="h-16 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="line-clamp-1 text-sm font-semibold text-[var(--ink-obsidian)]">
                        {title}
                      </p>
                      <div className="mt-1.5 inline-flex items-center rounded-full border border-[var(--border-stone)] bg-[var(--bg-limestone)]">
                        <button
                          type="button"
                          aria-label={
                            item.quantity <= 1
                              ? isAr
                                ? `إزالة ${title} من الحقيبة`
                                : `Remove ${title} from bag`
                              : isAr
                                ? `إنقاص كمية ${title}`
                                : `Decrease quantity of ${title}`
                          }
                          onClick={() =>
                            updateQuantity(item.slug, item.variantId, item.quantity - 1)
                          }
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold sm:h-9 sm:w-9"
                        >
                          <span aria-hidden="true">-</span>
                        </button>
                        <span className="price-tabular min-w-[20px] text-center text-xs font-bold">
                          <Bdi>{item.quantity}</Bdi>
                        </span>
                        <button
                          type="button"
                          aria-label={isAr ? `زيادة كمية ${title}` : `Increase quantity of ${title}`}
                          disabled={item.quantity >= 20}
                          onClick={() =>
                            updateQuantity(item.slug, item.variantId, item.quantity + 1)
                          }
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold disabled:opacity-40 sm:h-9 sm:w-9"
                        >
                          <span aria-hidden="true">+</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <span className="price-tabular shrink-0 text-sm font-bold text-[var(--ink-obsidian)]">
                    <Bdi>{(p.pricing.frontPriceEgp * item.quantity).toLocaleString("en-US")}</Bdi>{" "}
                    {isAr ? "ج.م" : "EGP"}
                  </span>
                </li>
              );
            })}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-[var(--border-stone)] pt-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-basalt)]">
                {isAr ? "المقتنيات (شاملة الحماية)" : "Objects (All-In Protected)"}
              </dt>
              <dd className="price-tabular font-semibold">
                <Bdi>{subtotalEgp.toLocaleString("en-US")}</Bdi> {isAr ? "ج.م" : "EGP"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-basalt)]">
                {isAr ? `شحن بوسطة (${selectedGov.nameAr})` : `Bosta Shipping (${selectedGov.nameEn})`}
              </dt>
              <dd className="price-tabular font-semibold">
                <Bdi>{selectedGov.shippingEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
              </dd>
            </div>
            {riskEvaluation.prepaidDiscountEgp > 0 ? (
              <div className="flex justify-between gap-3 text-[var(--status-olive)]">
                <dt>{isAr ? "خصم الدفع المسبق (2%)" : "Prepaid Incentive (-2%)"}</dt>
                <dd className="price-tabular font-semibold">
                  -<Bdi>{riskEvaluation.prepaidDiscountEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                </dd>
              </div>
            ) : null}
            {riskEvaluation.codSurchargeEgp > 0 ? (
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--ink-basalt)]">
                  {isAr ? "رسوم التحصيل للطلبات أقل من 350 ج.م" : "Micro-Order COD Fee"}
                </dt>
                <dd className="price-tabular font-semibold">
                  +<Bdi>{riskEvaluation.codSurchargeEgp}</Bdi> {isAr ? "ج.م" : "EGP"}
                </dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-3 border-t border-[var(--border-stone)] pt-2.5 text-base font-bold text-[var(--ink-obsidian)]">
              <dt>{isAr ? "الإجمالي النهائي" : "Final Total"}</dt>
              <dd className="price-tabular">
                <Bdi>{finalTotalFormatted}</Bdi> {isAr ? "ج.م" : "EGP"}
              </dd>
            </div>
            {riskEvaluation.payableNowEgp > 0 &&
            riskEvaluation.payableOnDeliveryEgp > 0 ? (
              <div className="flex justify-between gap-3 rounded-xl bg-[var(--bg-sand)] px-3 py-2">
                <dt className="font-semibold text-[var(--ink-obsidian)]">
                  {isAr
                    ? riskEvaluation.requiresDeposit
                      ? "المستحق الآن (مقدم 20%)"
                      : "المستحق الآن"
                    : riskEvaluation.requiresDeposit
                      ? "Due Now (20% deposit)"
                      : "Due Now"}
                </dt>
                <dd className="price-tabular font-bold text-[var(--accent-fustat-hover)]">
                  <Bdi>{dueNowFormatted}</Bdi> {isAr ? "ج.م" : "EGP"}
                </dd>
              </div>
            ) : null}
            {riskEvaluation.payableOnDeliveryEgp > 0 ? (
              <div className="flex justify-between gap-3">
                <dt className="text-[var(--ink-basalt)]">
                  {isAr ? "المستحق عند الاستلام" : "Due on Delivery"}
                </dt>
                <dd className="price-tabular font-semibold">
                  <Bdi>{payableOnDeliveryFormatted}</Bdi> {isAr ? "ج.م" : "EGP"}
                </dd>
              </div>
            ) : null}
          </dl>

          {riskEvaluation.requiresDeposit && paymentChoice !== "cod" ? (
            <p className="mt-3 rounded-xl border border-[var(--border-stone)] bg-[var(--bg-limestone)] p-3 text-xs leading-relaxed text-[var(--ink-basalt)]">
              {isAr
                ? "الدفع المسبق الكامل يفي بمتطلب مقدم 20% للطلبات من 1,500 ج.م أو القطع المفصلة."
                : "Full prepayment satisfies the 20% deposit rule for orders of 1,500 EGP or more and bespoke pieces."}
            </p>
          ) : null}

          <ul className="mt-5 space-y-2 border-t border-[var(--border-stone)] pt-4 text-xs text-[var(--ink-basalt)]">
            <li className="flex items-center gap-2">
              <TruckIcon size={15} className="shrink-0 text-[var(--accent-nile)]" />
              <span>
                {isAr
                  ? `التسليم المتوقع: ${selectedGov.etaAr}`
                  : `Expected delivery: ${selectedGov.etaEn}`}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheckIcon size={15} className="shrink-0 text-[var(--accent-nile)]" />
              <span>
                {isAr
                  ? "تغليف مزدوج وحماية كسر 30 يوماً"
                  : "Double-box packing & 30-day breakage guarantee"}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <ClockIcon size={15} className="shrink-0 text-[var(--accent-nile)]" />
              <span>
                {isAr
                  ? "استرجاع 14 يوماً للقطع الجاهزة (قانون 181/2018)"
                  : "14-day withdrawal on ready-made pieces (Law 181/2018)"}
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
