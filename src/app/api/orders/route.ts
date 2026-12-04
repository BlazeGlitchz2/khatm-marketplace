import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProductBySlug } from "@/data/catalog";
import { getCurrentUser } from "@/lib/auth";
import { findGovernorateByCode } from "@/lib/egypt-governorates";
import {
  dispatchPhoneMessage,
  normalizeEgyptPhone,
} from "@/lib/phone-messaging";
import { evaluateOrderRiskGate } from "@/lib/pricing";
import {
  recordOrder,
  recordPhoneMessage,
  type OrderStatus,
} from "@/lib/store";

export const runtime = "nodejs";

const orderRequestSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  mobile: z
    .string()
    .trim()
    .regex(/^01[0125][0-9]{8}$/, "Invalid Egyptian mobile number (01XXXXXXXXX)"),
  governorateCode: z.string().min(2),
  districtId: z.string().min(2),
  streetAndLandmark: z.string().trim().min(6).max(240),
  deliveryNote: z.string().trim().max(240).optional().default(""),
  paymentChoice: z.enum(["prepaid_instapay", "prepaid_card_wallet", "cod"]),
  art41BespokeAccepted: z.boolean().default(false),
  marketingOptIn: z.boolean().default(false),
  items: z
    .array(
      z.object({
        slug: z.string().min(2),
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = orderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const gov = findGovernorateByCode(parsed.data.governorateCode);
  if (!gov) {
    return NextResponse.json(
      { error: "Unknown Egyptian governorate" },
      { status: 400 },
    );
  }

  // Recompute all prices deterministically on server from canonical catalog (zero client trust)
  let itemsFrontPriceEgp = 0;
  let hasBespokeItem = false;

  for (const line of parsed.data.items) {
    const product = getProductBySlug(line.slug);
    if (!product) {
      return NextResponse.json(
        { error: `Unknown product ${line.slug}` },
        { status: 400 },
      );
    }
    const variant = product.variants.find((v) => v.id === line.variantId);
    if (!variant || !variant.inStock) {
      return NextResponse.json(
        { error: `Variant unavailable for ${product.slug}` },
        { status: 400 },
      );
    }
    itemsFrontPriceEgp += product.pricing.frontPriceEgp * line.quantity;
    if (product.isBespoke) {
      hasBespokeItem = true;
    }
  }

  if (hasBespokeItem && !parsed.data.art41BespokeAccepted) {
    return NextResponse.json(
      {
        error:
          "Law 181/2018 Article 41 acknowledgement is required for bespoke items",
      },
      { status: 422 },
    );
  }

  const risk = evaluateOrderRiskGate({
    itemsFrontPriceEgp,
    shippingEgp: gov.shippingEgp,
    hasBespokeItem,
    paymentChoice: parsed.data.paymentChoice,
  });

  if (parsed.data.paymentChoice === "cod" && !risk.allowCod) {
    return NextResponse.json(
      {
        error:
          "Orders above 30,000 EGP exceed Bosta COD cap and require full prepayment",
      },
      { status: 422 },
    );
  }

  const orderNumber = `KHM-${Date.now().toString().slice(-6)}`;
  const resolvedStatus: OrderStatus = risk.requiresWhatsappConfirmation
    ? "PENDING_WA_CONFIRMATION"
    : risk.requiresDeposit && parsed.data.paymentChoice === "cod"
      ? "AWAITING_20PCT_DEPOSIT"
      : "CONFIRMED_FOR_DISPATCH";

  const currentUser = await getCurrentUser().catch(() => null);
  const normPhone = normalizeEgyptPhone(parsed.data.mobile);
  const itemsCount = parsed.data.items.reduce((s, l) => s + l.quantity, 0);
  const itemsSummaryAr = parsed.data.items
    .map((line) => {
      const p = getProductBySlug(line.slug);
      return `${p ? p.titleAr : line.slug} ×${line.quantity}`;
    })
    .join(" · ");

  if (normPhone) {
    recordOrder({
      orderNumber,
      buyerUserId: currentUser?.id ?? null,
      customerName: parsed.data.fullName,
      mobileE164: normPhone.e164,
      governorateCode: gov.code,
      governorateNameAr: gov.nameAr,
      governorateNameEn: gov.nameEn,
      paymentChoice: parsed.data.paymentChoice,
      status: resolvedStatus,
      itemsCount,
      itemsSummaryAr,
      totalFrontEgp: itemsFrontPriceEgp,
      shippingEgp: gov.shippingEgp,
      totalDueNowEgp: risk.payableNowEgp,
      hasBespokeItem,
    });

    const msgBody = `شكراً لطلبك من خَتم (#${orderNumber}). إجمالي الطلب: ${risk.payableNowEgp} ج.م والتوصيل إلى ${gov.nameAr} خلال ${gov.etaAr}.`;
    const dispatched = await dispatchPhoneMessage({
      phoneE164: normPhone.e164,
      channel: "whatsapp",
      body: msgBody,
    });
    recordPhoneMessage({
      recipientPhoneE164: normPhone.e164,
      recipientName: parsed.data.fullName,
      channel: "whatsapp",
      direction: "outbound",
      templateKind: "order_confirmed",
      body: msgBody,
      status: dispatched.status,
      provider: dispatched.provider,
      providerMessageId: dispatched.providerMessageId,
      sentByUserId: currentUser?.id ?? null,
      orderNumber,
    });
  }

  return NextResponse.json({
    ok: true,
    orderNumber,
    status: resolvedStatus,
    governorate: {
      code: gov.code,
      nameAr: gov.nameAr,
      nameEn: gov.nameEn,
      shippingEgp: gov.shippingEgp,
      etaAr: gov.etaAr,
      etaEn: gov.etaEn,
    },
    itemsFrontPriceEgp,
    hasBespokeItem,
    art41RecordedAt: hasBespokeItem ? new Date().toISOString() : null,
    marketingConsentRecorded: {
      granted: parsed.data.marketingOptIn,
      policyVersion: "2026-11-29",
    },
    evaluation: risk,
  });
}
