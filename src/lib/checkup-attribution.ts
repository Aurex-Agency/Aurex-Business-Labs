import { audit } from "@/content/audit";

export const roofingPath = audit.path + "/roofing";
const keys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
] as const;

// The checkout URL and GHL can retain these values. Never forward arbitrary
// parameters, intake answers, personal contact details or a previous session.
export function campaignTags(input: unknown) {
  const tags: Record<string, string> = {};
  if (!input || typeof input !== "object") return tags;
  for (const key of keys) {
    const value = (input as Record<string, unknown>)[key];
    if (typeof value !== "string" || !value.trim()) continue;
    if (
      key === "fbclid"
        ? /^[A-Za-z0-9_.-]{1,500}$/.test(value)
        : /^[\p{L}\p{M}\p{N} _().,:+|&/-]{1,120}$/u.test(value)
    )
      tags[key] = value;
  }
  return tags;
}

export function taggedCheckout(
  url: string,
  tags: Record<string, string>,
  roofing: boolean,
) {
  const destination = new URL(url);
  if (roofing) destination.searchParams.set("source", "roofing");
  for (const [k, v] of Object.entries(campaignTags(tags)))
    destination.searchParams.set(k, v);
  return destination.href;
}
