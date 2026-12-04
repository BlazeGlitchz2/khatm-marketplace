import { describe, expect, it } from "vitest";
import {
  computeAllInProtectedPrice,
  evaluateOrderRiskGate,
} from "../pricing";
import {
  buildPaymobConcatenatedString,
  computePaymobHmacSha512,
  verifyPaymobHmac,
  type PaymobTransactionObj,
} from "../paymob";

describe("Deterministic All-In Protected Pricing (AGENTS.md Section 3)", () => {
  it("computes the 25 EGP buffer floor on micro and entry items", () => {
    const micro = computeAllInProtectedPrice(250);
    expect(micro.basePriceEgp).toBe(278);
    expect(micro.bufferEgp).toBe(25);
    expect(micro.frontPriceEgp).toBe(303);
    expect(micro.frontPricePiasters).toBe(30300);

    const entry = computeAllInProtectedPrice(500);
    expect(entry.basePriceEgp).toBe(556);
    expect(entry.bufferEgp).toBe(25);
    expect(entry.frontPriceEgp).toBe(581);
  });

  it("computes 4.5% protection buffer above the 25 EGP floor for core & high-ticket items", () => {
    const core = computeAllInProtectedPrice(850);
    expect(core.basePriceEgp).toBe(944);
    expect(core.bufferEgp).toBe(42);
    expect(core.frontPriceEgp).toBe(986);

    const high = computeAllInProtectedPrice(1500);
    expect(high.basePriceEgp).toBe(1667);
    expect(high.bufferEgp).toBe(75);
    expect(high.frontPriceEgp).toBe(1742);
  });

  it("applies COD surcharge under 350 EGP, -2% prepaid incentive on >=700 EGP, and 20% deposit on bespoke/high-ticket", () => {
    const microCod = evaluateOrderRiskGate({
      itemsFrontPriceEgp: 303,
      shippingEgp: 97,
      hasBespokeItem: false,
      paymentChoice: "cod",
    });
    expect(microCod.band).toBe("micro");
    expect(microCod.codSurchargeEgp).toBe(25);
    expect(microCod.requiresWhatsappConfirmation).toBe(true);
    expect(microCod.finalOrderTotalEgp).toBe(425);

    const corePrepaid = evaluateOrderRiskGate({
      itemsFrontPriceEgp: 986,
      shippingEgp: 97,
      hasBespokeItem: false,
      paymentChoice: "prepaid_instapay",
    });
    expect(corePrepaid.band).toBe("core");
    expect(corePrepaid.prepaidDiscountEgp).toBe(20);
    expect(corePrepaid.requiresDeposit).toBe(false);
    expect(corePrepaid.payableNowEgp).toBe(1063);

    const bespokeCod = evaluateOrderRiskGate({
      itemsFrontPriceEgp: 2322,
      shippingEgp: 97,
      hasBespokeItem: true,
      paymentChoice: "cod",
    });
    expect(bespokeCod.requiresDeposit).toBe(true);
    expect(bespokeCod.depositPercent).toBe(20);
    expect(bespokeCod.depositDueEgp).toBe(Math.round((2322 + 97) * 0.2));
    expect(bespokeCod.payableOnDeliveryEgp).toBe(
      2322 + 97 - bespokeCod.depositDueEgp,
    );
  });

  it("blocks COD above Bosta 30,000 EGP parcel cap", () => {
    const overCap = evaluateOrderRiskGate({
      itemsFrontPriceEgp: 31000,
      shippingEgp: 124,
      hasBespokeItem: false,
      paymentChoice: "cod",
    });
    expect(overCap.allowCod).toBe(false);
    expect(overCap.payableOnDeliveryEgp).toBe(0);
    expect(overCap.payableNowEgp).toBe(overCap.finalOrderTotalEgp);
  });
});

describe("Paymob 20-Field HMAC-SHA512 Verification", () => {
  const sampleObj: PaymobTransactionObj = {
    amount_cents: 100,
    created_at: "2020-03-25T18:39:44.719228",
    currency: "EGP",
    error_occured: false,
    has_parent_transaction: false,
    id: 2556706,
    integration_id: 6741,
    is_3d_secure: true,
    is_auth: false,
    is_capture: false,
    is_refunded: false,
    is_standalone_payment: true,
    is_voided: false,
    order: { id: 4778239, merchant_order_id: "KHM-1001" },
    owner: 4705,
    pending: false,
    source_data: { pan: "2346", sub_type: "MasterCard", type: "card" },
    success: true,
  };

  it("matches Paymob documented concatenation string exactly (with single-r error_occured)", () => {
    expect(buildPaymobConcatenatedString(sampleObj)).toBe(
      "1002020-03-25T18:39:44.719228EGPfalsefalse25567066741truefalsefalsefalsetruefalse47782394705false2346MasterCardcardtrue",
    );
  });

  it("verifies valid HMAC-SHA512 digest and rejects tampered amounts or missing HMAC", () => {
    const secret = "test_paymob_hmac_secret_value";
    const validHmac = computePaymobHmacSha512(sampleObj, secret);

    expect(
      verifyPaymobHmac({
        obj: sampleObj,
        receivedHmac: validHmac,
        hmacSecret: secret,
      }),
    ).toBe(true);

    expect(
      verifyPaymobHmac({
        obj: { ...sampleObj, amount_cents: 999999 },
        receivedHmac: validHmac,
        hmacSecret: secret,
      }),
    ).toBe(false);

    expect(
      verifyPaymobHmac({
        obj: sampleObj,
        receivedHmac: "invalid-short",
        hmacSecret: secret,
      }),
    ).toBe(false);
  });
});
