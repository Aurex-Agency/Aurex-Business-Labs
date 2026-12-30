import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { audit } from "@/content/audit";
import { report, spend } from "@/lib/roofing/db";
import { guard } from "@/lib/roofing/guard";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};
const names = {
  "120251288181200413": "V01 · Logo test",
  "120251288221460413": "V02 · Local competitor",
  "120251288221470413": "V03 · Before you hire",
  "120251288221480413": "V04 · Mystery shop",
  "120251288221490413": "V05 · Second opinion",
  "120251278601600413": "01 · Who gets the first call",
  "120251278623810413": "02 · 148 minutes",
  "120251278628680413": "03 · What the Checkup buys",
};
const cookie = "abl_owner";
const lifetime = 8 * 3600;
const secret = process.env.ABL_VIDEO_SECRET;
const digest = process.env.ABL_OWNER_DIGEST;
function equal(a: string, b: string) {
  const left = Buffer.from(a),
    right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
function sign(expiry: string) {
  return createHmac("sha256", secret!)
    .update("owner." + expiry + "." + digest)
    .digest("hex");
}
function result(status: number, value: unknown = {}) {
  return NextResponse.json(value, { status, headers });
}
function session(login: boolean) {
  const res = result(200);
  const expires = String(Date.now() + lifetime * 1000);
  res.cookies.set(cookie, login ? expires + "." + sign(expires) : "", {
    httpOnly: true,
    sameSite: "strict",
    secure: true,
    path: "/private/roofing",
    maxAge: login ? lifetime : 0,
  });
  return res;
}
const actions = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("report"),
    from: z.iso.date(),
    to: z.iso.date(),
  }),
  z.strictObject({
    action: z.literal("spend"),
    rows: z
      .array(
        z.strictObject({
          day: z.iso.date(),
          ad: z.string().regex(/^\d{12,22}$/),
          cents: z.int().min(0).max(100000000),
        }),
      )
      .min(1)
      .max(1000),
  }),
]);
export async function POST(r: NextRequest) {
  const status = guard(r, 30, 100000);
  if (status) return result(status);
  if (!secret || secret.length < 32 || !digest || !process.env.ABL_VIDEO_ROLE)
    return result(503);
  const data = await r.json().catch(() => null);
  if (data?.action === "logout") return session(false);
  if (data?.action === "login") {
    if (
      typeof data.password !== "string" ||
      !equal(createHash("sha256").update(data.password).digest("hex"), digest)
    )
      return result(401);
    return session(true);
  }
  const [exp, sig] = (r.cookies.get(cookie)?.value || "").split(".");
  if (
    !sig ||
    !/^\d{13}$/.test(exp) ||
    Number(exp) <= Date.now() ||
    !equal(sign(exp), sig)
  )
    return result(401);
  const parsed = actions.safeParse(data);
  if (!parsed.success) return result(400);
  const action = parsed.data;
  try {
    if (action.action === "spend") {
      if (
        new Set(action.rows.map((row) => row.day + "#" + row.ad)).size !==
        action.rows.length
      )
        return result(400);
      await spend(action.rows);
      return result(200);
    }
    if (
      action.from > action.to ||
      Date.parse(action.to) - Date.parse(action.from) > 89 * 86400000
    )
      return result(400);
    return result(200, {
      ...(await report(action.from, action.to)),
      price: audit.price,
      names,
    });
  } catch (e) {
    if (e instanceof RangeError) return result(413);
    console.error(
      "Roofing report unavailable",
      e instanceof Error ? e.name : "error",
    );
    return result(503);
  }
}

// Standalone HTML keeps all marketing tags and form capture off the login and report.
export function GET() {
  return new Response(
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Roofing performance | Aurex Business Labs</title>
<link rel="icon" href="/brand/aurex-mark.png">
<link rel="stylesheet" href="/owner/roofing.css"><script defer src="/owner/roofing.js"></script></head>
<body><header><img src="/brand/aurex.svg" width="124" height="43" alt="Aurex Business Labs"><span>Private reporting</span><button hidden id="logout">Sign out</button></header>
<main>
<p id="status" role="status"></p>
<section id="gate" hidden><img src="/brand/bookmark.svg" width="28" height="101" alt=""><p class="tag">Owner access</p>
<h1>Roofing performance</h1><form id="login" method="post">
<label for="password">Dashboard password</label><input id="password" type="password" autocomplete="current-password" required>
<button class="primary">Sign in &nbsp; →</button></form></section>
<noscript>Enable JavaScript to open the report.</noscript>
<div id="app" hidden><div class="top"><div><p class="tag">Business Checkup &nbsp; / &nbsp; Roofing</p><h1>Video performance</h1></div>
<div class="tools"><label>Through<input type="date" id="through" required></label><label>Period<select id="range"><option value="1">Today</option><option value="7" selected>Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></label>
<label>Creative<select id="ad"><option value="">All traffic</option></select></label><button id="refresh">Refresh ↻</button></div></div>
<p id="stamp"></p>
<div id="metrics"></div>
<div class="pair"><section><h2>Watch curve</h2><p>Share of starts that watched each second. Replays count once.</p><div id="curve"></div><div id="markers"></div></section>
<section><h2>From visit to sale</h2><p>Each rate uses landing sessions as the denominator.</p><div id="funnel"></div></section></div>
<section><h2>Creative comparison</h2><p>Daily Meta spend in USD. Costs appear only with an entry for every selected day, including zero-spend days.</p>
<div class="scroll" tabindex="0" role="region" aria-label="Creative comparison" id="creatives"></div>
<details><summary>Enter spend or import Meta CSV</summary>
<p>Saved amounts replace that ad’s daily spend. Use the same Central dates as this report.</p>
<form id="cost" class="tools"><label>Day<input id="day" type="date" required></label><label>Ad<select id="creative" required></select></label><label>Amount in USD<input id="amount" type="number" min="0" max="1000000" step=".01" required></label><button class="primary">Save spend</button></form>
<p>Export daily ad-level CSV with Day, Ad ID and Amount spent (USD). Use original IDs. Up to 1,000 rows.</p>
<label>Choose CSV<input type="file" id="csv" accept=".csv"></label><button id="upload" disabled>Import</button><p id="feedback" role="status"></p>
</details></section>
<section><div class="top"><h2>Viewing sessions</h2><label>Show<select id="filter"><option value="all">All sessions</option><option value="played">Started video</option><option value="finished">Completed</option><option value="check">Checkout clicked</option><option value="paid">Paid</option></select></label></div>
<p>Random IDs represent sessions. Blue marks footage played, gray marks skipped or unseen sections. Time includes replays.</p>
<div class="scroll" role="region" tabindex="0" aria-label="Sessions" id="sessions"></div><button id="more" hidden>Show more</button></section>
<footer>Times in US Central. Sources come from landing URL tags. A completion requires the end and at least 95% coverage. Sales are signed Whop payments matched to the visit start date. Gross revenue is before fees and later refunds. Unlinked orders are separate. Blockers and direct checkout can leave gaps.</footer>
</div></main></body></html>`,
    { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } },
  );
}
