import { after } from "next/server";
import { unwrapWebhook } from "@whop/sdk/helpers";
import { createHash } from "node:crypto";
import {
  mobile,
  confirmationConsent,
  confirmationTerms,
} from "@/lib/checkup-text";
import { z } from "zod";
import { audit } from "@/content/audit";
import { campaignTags, roofingPath } from "@/lib/checkup-attribution";

const price = z.object({
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/)
    .refine((v) => Number(v) === audit.price),
  currency: z.literal("usd"),
});
const payment = z.object({
  id: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
  account_id: z.string(),
  status: z.literal("paid"),
  substatus: z.literal("succeeded"),
  currency: z.literal("usd").optional(),
  billing_reason: z.literal("one_time").nullish(),
  refunded_at: z.null().optional(),
  refunded_amount: z
    .object({ amount: z.string().regex(/^0(?:\.0+)?$/) })
    .nullish(),
  customer_email: z.email(),
  metadata: z.unknown().optional(),
  subtotal: price,
  total: price,
  line_items: z.tuple([
    z.object({
      variant_id: z.literal(audit.planId),
      quantity: z.literal(1),
      subtotal: price,
    }),
  ]),
});
function checkupText(order: z.infer<typeof payment>) {
  const opt = z
    .object({
      checkup_sms: z.literal("v1"),
      checkup_mobile: z.string(),
      checkup_opted_at: z.iso.datetime(),
      checkup_buyer: z.string(),
      checkup_consent: z.literal(confirmationConsent),
      checkup_terms: z.literal(confirmationTerms),
      checkup_source: z.literal("aurexbusinesslab.com"),
    })
    .safeParse(order.metadata);
  if (!opt.success) return null;
  const m = opt.data,
    age = Date.now() - Date.parse(m.checkup_opted_at),
    phone = mobile(m.checkup_mobile);
  if (
    !phone ||
    age < 0 ||
    age > 86400000 ||
    m.checkup_buyer !==
      createHash("sha256")
        .update(order.customer_email.trim().toLowerCase())
        .digest("hex")
  )
    return null;
  return {
    smsPhone: phone,
    smsOptedAt: m.checkup_opted_at,
    smsPermission: m.checkup_consent + " " + m.checkup_terms,
  };
}
// Coalesce retries in this worker. The workflow must also deduplicate on receipt.
const deliveries = new Map<
  string,
  { expires: number; pending: Promise<boolean> }
>();
async function deliver(url: string, order: z.infer<typeof payment>) {
  try {
    const sms = checkupText(order);
    const campaign = campaignTags(order.metadata);
    const roofing = z
      .object({ checkup_page: z.literal(roofingPath) })
      .safeParse(order.metadata).success;
    const result = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": order.id,
      },
      body: JSON.stringify({
        event: sms ? "audit_paid_sms" : "audit_paid",
        ...sms,
        sourcePage: audit.path,
        checkoutPage: roofing ? roofingPath : audit.path,
        planId: audit.planId,
        ...campaign,
        receipt: order.id,
        email: order.customer_email,
        amount: audit.price,
        currency: "USD",
        intakePath: audit.path + "/intake",
      }),
      signal: AbortSignal.timeout(8000),
      redirect: "error",
      cache: "no-store",
    });
    return result.ok;
  } catch {
    return false;
  }
}
const respond = (status: number) => new Response(null, { status });
export async function POST(request: Request) {
  const key = process.env.WHOP_WEBHOOK_SECRET;
  const account = process.env.WHOP_ACCOUNT_ID;
  const url = process.env.GHL_AUDIT_WEBHOOK_URL;
  if (
    !key ||
    !account ||
    !url ||
    !URL.canParse(url) ||
    new URL(url).protocol !== "https:"
  )
    return respond(503);
  const limit = 256 * 1024;
  if (Number(request.headers.get("content-length")) > limit)
    return respond(413);
  let event: unknown;
  try {
    const body = await request.text();
    if (Buffer.byteLength(body) > limit) return respond(413);
    event = unwrapWebhook(body, {
      headers: Object.fromEntries(request.headers),
      key,
    });
  } catch {
    return respond(401);
  }
  const envelope = z
    .object({
      type: z.string(),
      // Whop v1 allows this field to be omitted or null on the envelope.
      // The actual payment must still identify the configured account.
      account_id: z.string().nullish(),
      api_version: z.literal("v1"),
      data: z.unknown(),
    })
    .safeParse(event);
  if (!envelope.success) {
    // Report only schema field names to the signed sender, never buyer data.
    return Response.json(
      { invalid: envelope.error.issues.map((issue) => issue.path.join(".")) },
      { status: 400 },
    );
  }
  if (
    envelope.data.type !== "payment.succeeded" ||
    (envelope.data.account_id != null && envelope.data.account_id !== account)
  )
    return respond(204);
  const items = z
    .object({
      line_items: z.array(z.object({ variant_id: z.string().nullable() })),
    })
    .safeParse(envelope.data.data);
  if (
    items.success &&
    !items.data.line_items.some((i) => i.variant_id === audit.planId)
  )
    return respond(204);
  const parsed = payment.safeParse(envelope.data.data);
  // Unexpected payments require manual reconciliation, including any different total.
  if (!parsed.success || parsed.data.account_id !== account)
    return respond(422);
  const order = parsed.data,
    now = Date.now();
  for (const [id, value] of deliveries)
    if (value.expires <= now) deliveries.delete(id);
  let record = deliveries.get(order.id);
  if (!record) {
    if (deliveries.size >= 5000) return respond(503);
    record = { expires: now + 3600000, pending: deliver(url, order) };
    deliveries.set(order.id, record);
    const meta = z
      .object({
        checkup_page: z.literal(roofingPath),
        abl_visit: z
          .string()
          .regex(/^\d{13}\.[a-f0-9-]{36}$/)
          .optional(),
      })
      .safeParse(order.metadata);
    if (meta.success && process.env.ABL_VIDEO_ROLE) {
      const receipt = createHash("sha256").update(order.id).digest("hex");
      after(async () => {
        try {
          const { sale } = await import("@/lib/roofing/db");
          await sale(receipt, meta.data.abl_visit ?? null);
        } catch {
          console.error("Verified roofing payment analytics write failed");
        }
      });
    }
  }
  if (await record.pending) return respond(204);
  if (deliveries.get(order.id) === record) deliveries.delete(order.id);
  return respond(502);
}
