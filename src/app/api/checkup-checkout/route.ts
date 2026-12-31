import { audit } from "@/content/audit";
import { campaignTags, roofingPath } from "@/lib/checkup-attribution";
import {
  mobile,
  confirmationConsent,
  confirmationTerms,
} from "@/lib/checkup-text";
import { createHash } from "node:crypto";
import { z } from "zod";

const reject = (status: number) => new Response(null, { status });
const attempts = new Map<string, { count: number; expires: number }>();

export async function POST(request: Request) {
  if (process.env.NEXT_PUBLIC_CHECKUP_TEST_PLAN) return reject(503);
  const key = process.env.WHOP_CHECKOUT_KEY,
    account = process.env.WHOP_ACCOUNT_ID;
  if (!key || !account) return reject(503);
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return reject(403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reject(415);
  if (Number(request.headers.get("content-length")) > 4096) return reject(413);
  const now = Date.now();
  for (const [id, a] of attempts) if (a.expires <= now) attempts.delete(id);
  const ip = request.headers.get("x-real-ip") || "unknown";
  const attempt = attempts.get(ip) ?? { count: 0, expires: now + 60000 };
  if (attempt.count >= 6 || attempts.size >= 10000) return reject(429);
  attempt.count++;
  attempts.set(ip, attempt);
  try {
    const text = await request.text();
    if (Buffer.byteLength(text) > 4096) return reject(413);
    const campaign = z.record(z.string(), z.string()).optional();
    const input = z
      .discriminatedUnion("consent", [
        z.strictObject({
          consent: z.literal(false),
          page: z.literal(roofingPath),
          videoSession: z
            .string()
            .regex(/^\d{13}\.[a-f0-9-]{36}$/)
            .optional(),
          campaign,
        }),
        z.strictObject({
          phone: z.string(),
          email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
          consent: z.literal(true),
          page: z.literal(roofingPath).optional(),
          videoSession: z
            .string()
            .regex(/^\d{13}\.[a-f0-9-]{36}$/)
            .optional(),
          campaign,
        }),
      ])
      .safeParse(JSON.parse(text));
    if (!input.success) return reject(400);
    const meta = {
      checkup_page: input.data.page ?? audit.path,
      ...campaignTags(input.data.campaign),
      ...(input.data.page === roofingPath &&
        input.data.videoSession &&
        request.headers.get("sec-gpc") !== "1" && {
          abl_visit: input.data.videoSession,
        }),
    };
    const phone = input.data.consent ? mobile(input.data.phone) : null;
    if (input.data.consent && !phone) return reject(400);
    // Bind the permission to this buyer, even if the hosted link is shared.
    const metadata = input.data.consent
      ? {
          ...meta,
          checkup_sms: "v1",
          checkup_mobile: phone,
          checkup_opted_at: new Date(now).toISOString(),
          checkup_buyer: createHash("sha256")
            .update(input.data.email)
            .digest("hex"),
          checkup_consent: confirmationConsent,
          checkup_terms: confirmationTerms,
          checkup_source: "aurexbusinesslab.com",
        }
      : meta;
    const response = await fetch(
      "https://api.whop.com/api/v1/checkout_configurations",
      {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
          "Api-Version-Date": "2026-12-23",
        },
        body: JSON.stringify({
          account_id: account,
          variant_id: audit.planId,
          metadata,
          redirect_url: "https://aurexbusinesslab.com/business-checkup/intake",
        }),
      },
    );
    if (!response.ok) return reject(502);
    const session = await response.json();
    if (
      session.account_id !== account ||
      typeof session.purchase_url !== "string" ||
      !/^https:\/\/whop\.com\/checkout\/[\w-]+\/?(?:\?[^#]*)?$/.test(
        session.purchase_url,
      )
    )
      return reject(502);
    return Response.json(
      {
        url: session.purchase_url,
        id:
          typeof session.id === "string" && /^ch_[a-zA-Z0-9]+$/.test(session.id)
            ? session.id
            : undefined,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return reject(error instanceof SyntaxError ? 400 : 502);
  }
}
