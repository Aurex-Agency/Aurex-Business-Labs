import { createHash } from "node:crypto";
const counts = new Map<string, { n: number; until: number }>();
export function guard(r: Request, limit: number, max: number) {
  if (r.headers.get("origin") !== new URL(r.url).origin) return 403;
  if (!r.headers.get("content-type")?.startsWith("application/json"))
    return 415;
  const size = Number(r.headers.get("content-length") ?? -1);
  if (size < 1 || size > max) return 413;
  const now = Date.now();
  const id = createHash("sha256")
    .update(limit + "-" + (r.headers.get("x-real-ip") || "local"))
    .digest("hex");
  if (counts.size >= 5000)
    for (const [key, a] of counts) if (a.until < now) counts.delete(key);
  if (counts.size >= 10000) return 429;
  let row = counts.get(id);
  if (!row || row.until < now) {
    row = { n: 0, until: now + 60000 };
    counts.set(id, row);
  }
  return ++row.n > limit ? 429 : 0;
}
