import crypto from "node:crypto";

/**
 * Exact 20-key Paymob Transaction Processed Callback order.
 * Note Paymob's documented single-'r' spelling: `error_occured`.
 */
export const PAYMOB_HMAC_FIELDS = [
  "amount_cents",
  "created_at",
  "currency",
  "error_occured",
  "has_parent_transaction",
  "id",
  "integration_id",
  "is_3d_secure",
  "is_auth",
  "is_capture",
  "is_refunded",
  "is_standalone_payment",
  "is_voided",
  "order.id",
  "owner",
  "pending",
  "source_data.pan",
  "source_data.sub_type",
  "source_data.type",
  "success",
] as const;

export interface PaymobTransactionObj {
  amount_cents: number | string;
  created_at: string;
  currency: string;
  error_occured: boolean | string;
  has_parent_transaction: boolean | string;
  id: number | string;
  integration_id: number | string;
  is_3d_secure: boolean | string;
  is_auth: boolean | string;
  is_capture: boolean | string;
  is_refunded: boolean | string;
  is_standalone_payment: boolean | string;
  is_voided: boolean | string;
  order?: {
    id?: number | string;
    merchant_order_id?: string | null;
  };
  owner: number | string;
  pending: boolean | string;
  source_data?: {
    pan?: string | null;
    sub_type?: string | null;
    type?: string | null;
  };
  success: boolean | string;
}

function readNestedField(
  obj: PaymobTransactionObj,
  path: (typeof PAYMOB_HMAC_FIELDS)[number],
): string {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== "object") {
      return "";
    }
    current = (current as Record<string, unknown>)[part];
  }
  if (current === null || current === undefined) {
    return "";
  }
  return String(current);
}

export function buildPaymobConcatenatedString(obj: PaymobTransactionObj): string {
  return PAYMOB_HMAC_FIELDS.map((field) => readNestedField(obj, field)).join("");
}

export function computePaymobHmacSha512(
  obj: PaymobTransactionObj,
  hmacSecret: string,
): string {
  const message = buildPaymobConcatenatedString(obj);
  return crypto
    .createHmac("sha512", hmacSecret)
    .update(message, "utf8")
    .digest("hex")
    .toLowerCase();
}

export function verifyPaymobHmac(params: {
  obj: PaymobTransactionObj;
  receivedHmac: string | null | undefined;
  hmacSecret: string;
}): boolean {
  const { obj, receivedHmac, hmacSecret } = params;
  if (!receivedHmac || !hmacSecret) {
    return false;
  }

  const normalizedReceived = receivedHmac.trim().toLowerCase();
  if (!/^[0-9a-f]{128}$/.test(normalizedReceived)) {
    return false;
  }

  const expectedHex = computePaymobHmacSha512(obj, hmacSecret);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  const receivedBuf = Buffer.from(normalizedReceived, "hex");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
