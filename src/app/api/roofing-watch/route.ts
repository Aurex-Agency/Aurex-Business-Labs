import { z } from "zod";
import { guard } from "@/lib/roofing/guard";
import { visit } from "@/lib/roofing/db";

const tag = z.string().regex(/^(?:\d{12,22})?$/);
const count = z.int().min(0).max(10000);
const schema = z.strictObject({
  id: z
    .string()
    .regex(
      /^\d{13}\.[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
    ),
  seq: z.int(),
  ad: tag,
  campaign: tag,
  adset: tag,
  source: z.enum([
    "fb",
    "ig",
    "an",
    "msg",
    "facebook",
    "instagram",
    "meta",
    "google",
    "other",
  ]),
  device: z.enum(["phone", "tablet", "desktop"]),
  plays: count,
  seeks: count,
  pauses: count,
  replays: count,
  seconds: z.number().min(0).max(86400),
  last: z.number().min(0).max(233),
  coverage: z.string().regex(/^[01]{233}$/),
  checkout: z.boolean(),
  ended: z.boolean(),
});
const reject = (status: number) => new Response(null, { status });
export async function POST(r: Request) {
  if (!process.env.ABL_VIDEO_ROLE || r.headers.get("sec-gpc") === "1")
    return reject(204);
  const status = guard(r, 120, 2048);
  if (status) return reject(status);
  const parsed = schema.safeParse(await r.json().catch(() => null));
  if (!parsed.success) return reject(400);
  const s = parsed.data,
    start = Number(s.id.split(".")[0]);
  if (
    Math.abs(Date.now() - s.seq) > 900000 ||
    start > s.seq ||
    s.seq - start > 86400000
  )
    return reject(400);
  const region = ["x-vercel-ip-country", "x-vercel-ip-country-region"]
    .map((k) => r.headers.get(k))
    .filter((v) => /^[A-Z0-9]{1,4}$/.test(v || ""))
    .join("-");
  try {
    await visit({ ...s, region });
    return reject(204);
  } catch {
    console.error("Roofing visit write failed");
    return reject(503);
  }
}
