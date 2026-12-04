export type MessageChannel = "whatsapp" | "sms";
export type MessageDirection = "outbound" | "inbound";
export type MessageTemplateKind =
  | "otp_code"
  | "welcome"
  | "order_confirmed"
  | "order_dispatched"
  | "deposit_reminder"
  | "workshop_verified"
  | "concierge_inquiry"
  | "custom";

export interface NormalizedEgyptPhone {
  valid: true;
  e164: string; // +2010XXXXXXXX
  local: string; // 010XXXXXXXX
  display: string; // +20 100 111 2233
  waDigits: string; // 2010XXXXXXXX
}

const ARABIC_INDIC_MAP: Record<string, string> = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
};

function toAsciiDigits(input: string): string {
  return input
    .trim()
    .replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_INDIC_MAP[ch] ?? ch);
}

/**
 * Normalizes Egyptian mobile numbers (Vodafone 010, Etisalat 011, Orange 012, WE 015).
 * Accepts `01XXXXXXXXX`, `+201XXXXXXXXX`, `201XXXXXXXXX`, `00201XXXXXXXXX`, or spaced/dashed variants.
 */
export function normalizeEgyptPhone(input: string): NormalizedEgyptPhone | null {
  if (!input) return null;
  const ascii = toAsciiDigits(input);
  let digits = ascii.replace(/[^\d]/g, "");

  if (digits.startsWith("0020")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("20") && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  } else if (digits.length === 10 && /^1[0125]\d{8}$/.test(digits)) {
    digits = `0${digits}`;
  }

  if (!/^01[0125]\d{8}$/.test(digits)) {
    return null;
  }

  const subscriber = digits.slice(1); // 1XXXXXXXXX (10 digits)
  const e164 = `+20${subscriber}`;
  const waDigits = `20${subscriber}`;
  const display = `+20 ${subscriber.slice(0, 3)} ${subscriber.slice(3, 6)} ${subscriber.slice(6)}`;

  return {
    valid: true,
    e164,
    local: digits,
    display,
    waDigits,
  };
}

export function buildWhatsAppDeepLink(phoneE164: string, body: string): string {
  const norm = normalizeEgyptPhone(phoneE164);
  const digits = norm ? norm.waDigits : phoneE164.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
}

export interface MessageTemplateDef {
  kind: MessageTemplateKind;
  labelAr: string;
  labelEn: string;
  bodyAr: string;
  bodyEn: string;
}

export const MESSAGE_TEMPLATES: MessageTemplateDef[] = [
  {
    kind: "order_confirmed",
    labelAr: "تأكيد استلام الطلب",
    labelEn: "Order Confirmation",
    bodyAr:
      "أهلاً بك في خَتم. تم تأكيد طلبك رقم #ORDER# وجارٍ تجهيزه داخل الورشة بالتغليف المزدوج المؤمّن.",
    bodyEn:
      "Welcome to KHATM. Order #ORDER# is confirmed and being double-boxed at the artisan workshop.",
  },
  {
    kind: "order_dispatched",
    labelAr: "تم شحن الطلب",
    labelEn: "Order Dispatched",
    bodyAr:
      "أخبار سارة من خَتم! خرج طلبك #ORDER# للتوصيل عبر الشحن المؤمّن وسيصلك المندوب قريباً.",
    bodyEn:
      "Good news from KHATM! Your order #ORDER# has been handed to the insured courier for delivery.",
  },
  {
    kind: "deposit_reminder",
    labelAr: "تأكيد عربون 20%",
    labelEn: "20% Bespoke Deposit",
    bodyAr:
      "تذكير لطيف من خَتم: لإتمام تجهيز القطعة المفصلة في طلبك #ORDER# يرجى تأكيد دفعة الجدية (20%) عبر إنستاباي أو المحفظة.",
    bodyEn:
      "KHATM reminder: please complete your 20% refundable craft deposit via InstaPay or Wallet to start work on #ORDER#.",
  },
  {
    kind: "workshop_verified",
    labelAr: "توثيق الورشة",
    labelEn: "Workshop Seal Verified",
    bodyAr:
      "مبروك! حصلت ورشتكم على ختم التوثيق الرسمي في منصة خَتم وأصبحت جميع قطعكم ظاهرة في السوق.",
    bodyEn:
      "Congratulations! Your workshop earned the official KHATM Verified Seal and your pieces are now featured.",
  },
  {
    kind: "custom",
    labelAr: "رسالة مخصصة",
    labelEn: "Custom Message",
    bodyAr: "",
    bodyEn: "",
  },
];

export interface MessagingProviderDiagnostics {
  whatsappConfigured: boolean;
  twilioConfigured: boolean;
  databaseConfigured: boolean;
  authSecretConfigured: boolean;
  paymobConfigured: boolean;
  sandboxMode: boolean;
}

export function getMessagingProviderStatus(): MessagingProviderDiagnostics {
  const whatsappConfigured = Boolean(
    process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID,
  );
  const twilioConfigured = Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_NUMBER,
  );
  return {
    whatsappConfigured,
    twilioConfigured,
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    authSecretConfigured: Boolean(process.env.KHATM_AUTH_SECRET),
    paymobConfigured: Boolean(
      process.env.PAYMOB_SECRET_KEY && process.env.PAYMOB_HMAC_SECRET,
    ),
    sandboxMode: !whatsappConfigured && !twilioConfigured,
  };
}

export interface DispatchPhoneResult {
  status: "sent" | "queued_demo" | "failed";
  provider: "meta_whatsapp" | "twilio_sms" | "khatm_sandbox";
  providerMessageId: string | null;
  waDeepLink: string;
  errorDetail?: string;
}

export async function dispatchPhoneMessage(params: {
  phoneE164: string;
  channel: MessageChannel;
  body: string;
}): Promise<DispatchPhoneResult> {
  const waDeepLink = buildWhatsAppDeepLink(params.phoneE164, params.body);

  if (
    params.channel === "whatsapp" &&
    process.env.WHATSAPP_CLOUD_TOKEN &&
    process.env.WHATSAPP_PHONE_NUMBER_ID
  ) {
    try {
      const toDigits = params.phoneE164.replace(/[^\d]/g, "");
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: toDigits,
            type: "text",
            text: { body: params.body },
          }),
        },
      );
      if (res.ok) {
        const json = (await res.json()) as {
          messages?: Array<{ id?: string }>;
        };
        return {
          status: "sent",
          provider: "meta_whatsapp",
          providerMessageId: json.messages?.[0]?.id ?? null,
          waDeepLink,
        };
      }
      return {
        status: "failed",
        provider: "meta_whatsapp",
        providerMessageId: null,
        waDeepLink,
        errorDetail: `HTTP ${res.status}`,
      };
    } catch (err) {
      return {
        status: "failed",
        provider: "meta_whatsapp",
        providerMessageId: null,
        waDeepLink,
        errorDetail: err instanceof Error ? err.message : "Network failure",
      };
    }
  }

  if (
    params.channel === "sms" &&
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_FROM_NUMBER
  ) {
    try {
      const creds = Buffer.from(
        `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`,
      ).toString("base64");
      const form = new URLSearchParams({
        To: params.phoneE164,
        From: process.env.TWILIO_FROM_NUMBER,
        Body: params.body,
      });
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${creds}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: form.toString(),
        },
      );
      if (res.ok) {
        const json = (await res.json()) as { sid?: string };
        return {
          status: "sent",
          provider: "twilio_sms",
          providerMessageId: json.sid ?? null,
          waDeepLink,
        };
      }
      return {
        status: "failed",
        provider: "twilio_sms",
        providerMessageId: null,
        waDeepLink,
        errorDetail: `HTTP ${res.status}`,
      };
    } catch (err) {
      return {
        status: "failed",
        provider: "twilio_sms",
        providerMessageId: null,
        waDeepLink,
        errorDetail: err instanceof Error ? err.message : "Network failure",
      };
    }
  }

  return {
    status: "queued_demo",
    provider: "khatm_sandbox",
    providerMessageId: `sandbox-${Date.now()}`,
    waDeepLink,
  };
}
