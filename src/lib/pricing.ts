export type OrderRiskBand =
  | "micro"
  | "entry"
  | "core"
  | "high_ticket"
  | "bespoke"
  | "heirloom";

export type PaymentRailChoice =
  | "prepaid_card_wallet"
  | "prepaid_instapay"
  | "cod";

export interface CraftPriceBreakdown {
  sellerNetEgp: number;
  sellerNetPiasters: number;
  commissionRate: number;
  commissionEgp: number;
  commissionPiasters: number;
  basePriceEgp: number;
  basePricePiasters: number;
  bufferEgp: number;
  bufferPiasters: number;
  frontPriceEgp: number;
  frontPricePiasters: number;
}

export interface OrderRiskEvaluation {
  band: OrderRiskBand;
  allowCod: boolean;
  codAllowedReasonAr: string;
  codAllowedReasonEn: string;
  requiresWhatsappConfirmation: boolean;
  requiresDeposit: boolean;
  depositPercent: number;
  depositDueEgp: number;
  depositDuePiasters: number;
  codSurchargeEgp: number;
  prepaidDiscountEgp: number;
  payableNowEgp: number;
  payableOnDeliveryEgp: number;
  finalOrderTotalEgp: number;
  finalOrderTotalPiasters: number;
}

export const DEFAULT_COMMISSION_RATE = 0.10;
export const VERIFIED_VOLUME_COMMISSION_RATE = 0.08;
export const BUFFER_RATE = 0.045;
export const BUFFER_FLOOR_EGP = 25;
export const BOSTA_COD_CAP_EGP = 30_000;

export function toPiasters(egp: number): number {
  return Math.round(egp * 100);
}

/**
 * Deterministic server-side pricing formula (AGENTS.md Section 3).
 * LLMs NEVER compute commission, protection buffer, or front-page price.
 */
export function computeAllInProtectedPrice(
  sellerNetEgp: number,
  commissionRate: number = DEFAULT_COMMISSION_RATE,
): CraftPriceBreakdown {
  if (!Number.isFinite(sellerNetEgp) || sellerNetEgp <= 0) {
    throw new Error("sellerNetEgp must be a positive finite number");
  }
  if (commissionRate <= 0 || commissionRate >= 0.5) {
    throw new Error("commissionRate out of valid range (0, 0.5)");
  }

  const normalizedSellerNet = Math.round(sellerNetEgp);
  const basePriceEgp = Math.round(normalizedSellerNet / (1 - commissionRate));
  const commissionEgp = basePriceEgp - normalizedSellerNet;
  const bufferEgp = Math.max(
    BUFFER_FLOOR_EGP,
    Math.round(basePriceEgp * BUFFER_RATE),
  );
  const frontPriceEgp = basePriceEgp + bufferEgp;

  return {
    sellerNetEgp: normalizedSellerNet,
    sellerNetPiasters: toPiasters(normalizedSellerNet),
    commissionRate,
    commissionEgp,
    commissionPiasters: toPiasters(commissionEgp),
    basePriceEgp,
    basePricePiasters: toPiasters(basePriceEgp),
    bufferEgp,
    bufferPiasters: toPiasters(bufferEgp),
    frontPriceEgp,
    frontPricePiasters: toPiasters(frontPriceEgp),
  };
}

export function classifyOrderBand(
  itemsFrontPriceEgp: number,
  hasBespokeItem: boolean,
): OrderRiskBand {
  if (hasBespokeItem) {
    return itemsFrontPriceEgp >= 5000 ? "heirloom" : "bespoke";
  }
  if (itemsFrontPriceEgp >= 5000) return "heirloom";
  if (itemsFrontPriceEgp >= 1500) return "high_ticket";
  if (itemsFrontPriceEgp >= 700) return "core";
  if (itemsFrontPriceEgp >= 350) return "entry";
  return "micro";
}

/**
 * Computes COD risk gates, WhatsApp confirmation requirement, -2% prepaid
 * incentive (core/high tiers), and mandatory 20% deposit for bespoke / >=1,500 EGP.
 */
export function evaluateOrderRiskGate(params: {
  itemsFrontPriceEgp: number;
  shippingEgp: number;
  hasBespokeItem: boolean;
  paymentChoice: PaymentRailChoice;
}): OrderRiskEvaluation {
  const itemsTotal = Math.round(params.itemsFrontPriceEgp);
  const shipping = Math.round(params.shippingEgp);
  const band = classifyOrderBand(itemsTotal, params.hasBespokeItem);

  const grossBeforeAdjustments = itemsTotal + shipping;
  const exceedsBostaCodCap = grossBeforeAdjustments > BOSTA_COD_CAP_EGP;

  const allowCod = !exceedsBostaCodCap;
  const codSurchargeEgp =
    params.paymentChoice === "cod" && band === "micro" ? 25 : 0;

  // -2% prepaid checkout incentive on core and above non-COD orders
  const eligibleForPrepaidIncentive =
    params.paymentChoice !== "cod" && itemsTotal >= 700;
  const prepaidDiscountEgp = eligibleForPrepaidIncentive
    ? Math.round(itemsTotal * 0.02)
    : 0;

  const finalOrderTotalEgp = Math.max(
    0,
    itemsTotal + shipping + codSurchargeEgp - prepaidDiscountEgp,
  );

  const requiresDeposit = params.hasBespokeItem || itemsTotal >= 1500;
  const depositPercent = requiresDeposit ? 20 : 0;

  let payableNowEgp = finalOrderTotalEgp;
  let payableOnDeliveryEgp = 0;
  let depositDueEgp = 0;

  if (params.paymentChoice === "cod") {
    if (exceedsBostaCodCap) {
      payableNowEgp = finalOrderTotalEgp;
      payableOnDeliveryEgp = 0;
    } else if (requiresDeposit) {
      depositDueEgp = Math.round(finalOrderTotalEgp * 0.2);
      payableNowEgp = depositDueEgp;
      payableOnDeliveryEgp = finalOrderTotalEgp - depositDueEgp;
    } else {
      payableNowEgp = 0;
      payableOnDeliveryEgp = finalOrderTotalEgp;
    }
  }

  const requiresWhatsappConfirmation =
    params.paymentChoice === "cod" && !exceedsBostaCodCap;

  const codAllowedReasonAr = exceedsBostaCodCap
    ? "يتجاوز الحد الأقصى للدفع عند الاستلام لدى بوسطة (30,000 ج.م)، ويتطلب الدفع المسبق الكامل."
    : requiresDeposit
      ? "يتطلب تأكيداً مسبقاً بنسبة 20% عبر إنستاباي أو المحفظة الإلكترونية، والباقي عند الاستلام."
      : band === "micro"
        ? "تُضاف رسوم تحصيل عند الاستلام بقيمة 25 ج.م للطلبات أقل من 350 ج.م."
        : "يتطلب تأكيد الطلب برسالة واتساب بضغطة واحدة قبل الشحن.";

  const codAllowedReasonEn = exceedsBostaCodCap
    ? "Exceeds Bosta 30,000 EGP COD limit; full prepayment is required."
    : requiresDeposit
      ? "Requires a 20% InstaPay or wallet deposit applied to total, with balance paid on delivery."
      : band === "micro"
        ? "Orders under 350 EGP carry a 25 EGP COD handling fee (free on prepaid rails)."
        : "Requires one-tap WhatsApp order confirmation before workshop dispatch.";

  return {
    band,
    allowCod,
    codAllowedReasonAr,
    codAllowedReasonEn,
    requiresWhatsappConfirmation,
    requiresDeposit,
    depositPercent,
    depositDueEgp,
    depositDuePiasters: toPiasters(depositDueEgp),
    codSurchargeEgp,
    prepaidDiscountEgp,
    payableNowEgp,
    payableOnDeliveryEgp,
    finalOrderTotalEgp,
    finalOrderTotalPiasters: toPiasters(finalOrderTotalEgp),
  };
}
