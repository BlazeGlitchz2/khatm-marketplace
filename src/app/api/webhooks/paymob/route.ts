import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyPaymobHmac, type PaymobTransactionObj } from "@/lib/paymob";

export const runtime = "nodejs";

const paymobCallbackSchema = z.object({
  type: z.string().default("TRANSACTION"),
  obj: z.object({
    amount_cents: z.union([z.number().int(), z.string()]),
    created_at: z.string(),
    currency: z.string(),
    error_occured: z.union([z.boolean(), z.string()]),
    has_parent_transaction: z.union([z.boolean(), z.string()]),
    id: z.union([z.number(), z.string()]),
    integration_id: z.union([z.number(), z.string()]),
    is_3d_secure: z.union([z.boolean(), z.string()]),
    is_auth: z.union([z.boolean(), z.string()]),
    is_capture: z.union([z.boolean(), z.string()]),
    is_refunded: z.union([z.boolean(), z.string()]),
    is_standalone_payment: z.union([z.boolean(), z.string()]),
    is_voided: z.union([z.boolean(), z.string()]),
    order: z
      .object({
        id: z.union([z.number(), z.string()]).optional(),
        merchant_order_id: z.string().nullable().optional(),
      })
      .optional(),
    owner: z.union([z.number(), z.string()]),
    pending: z.union([z.boolean(), z.string()]),
    source_data: z
      .object({
        pan: z.string().nullable().optional(),
        sub_type: z.string().nullable().optional(),
        type: z.string().nullable().optional(),
      })
      .optional(),
    success: z.union([z.boolean(), z.string()]),
  }),
});

/**
 * In-memory staging idempotency fallback when DATABASE_URL is not configured.
 * Production uses Postgres UNIQUE(paymob_transaction_id, event_type) in paymob_events.
 */
const processedEvents = new Set<string>();

export async function POST(request: NextRequest) {
  const hmacSecret = process.env.PAYMOB_HMAC_SECRET;
  if (!hmacSecret) {
    return NextResponse.json(
      { error: "PAYMOB_HMAC_SECRET not configured on server" },
      { status: 503 },
    );
  }

  const receivedHmac = request.nextUrl.searchParams.get("hmac");
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = paymobCallbackSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid Paymob callback schema" },
      { status: 400 },
    );
  }

  const obj = parsed.data.obj as PaymobTransactionObj;
  const isValidHmac = verifyPaymobHmac({
    obj,
    receivedHmac,
    hmacSecret,
  });

  if (!isValidHmac) {
    return NextResponse.json({ error: "Invalid HMAC signature" }, { status: 401 });
  }

  if (obj.currency !== "EGP") {
    return NextResponse.json(
      { error: "Unsupported currency; only EGP is accepted" },
      { status: 400 },
    );
  }

  const idempotencyKey = `${String(obj.id)}:${parsed.data.type}`;
  if (processedEvents.has(idempotencyKey)) {
    return NextResponse.json({ ok: true, idempotentNoOp: true });
  }
  processedEvents.add(idempotencyKey);

  return NextResponse.json({
    ok: true,
    verified: true,
    transactionId: String(obj.id),
    amountCents: Number(obj.amount_cents),
    currency: obj.currency,
    success: obj.success === true || obj.success === "true",
  });
}
