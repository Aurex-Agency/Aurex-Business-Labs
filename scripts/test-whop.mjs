import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { Webhook } from "standardwebhooks";
import ts from "typescript";

const require = createRequire(import.meta.url);
async function load(path, imports = {}) {
  const code = ts.transpileModule(await readFile(path, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const exports = {};
  new Function("exports", "require", code)(
    exports,
    (name) => imports[name] ?? require(name),
  );
  return exports;
}
const content = await load("src/content/audit.ts");
const jobs = [],
  sales = [];
process.env.ABL_VIDEO_ROLE = "test";
const imports = {
  "next/server": { after: (fn) => jobs.push(fn) },
  "@/lib/roofing/db": { sale: (...args) => sales.push(args) },
  "@/lib/checkup-attribution": await load("src/lib/checkup-attribution.ts", {
    "@/content/audit": content,
  }),
  "@/lib/checkup-text": await load("src/lib/checkup-text.ts"),
  "@/content/audit": content,
};
const { POST } = await load("src/app/api/whop/route.ts", imports);
const { POST: checkout } = await load(
  "src/app/api/checkup-checkout/route.ts",
  imports,
);
const key = "ws_fixture",
  account = "biz_fixture",
  subtotal = { amount: "299.00", currency: "usd" };
const data = {
  id: "pay_fixture",
  account_id: account,
  status: "paid",
  substatus: "succeeded",
  customer_email: "buyer@example.com",
  subtotal,
  total: subtotal,
  line_items: [{ variant_id: content.audit.planId, quantity: 1, subtotal }],
};
const webhook = new Webhook(Buffer.from(key).toString("base64"));
async function send(overrides = {}, tamper = false, date = new Date()) {
  const body = JSON.stringify({
    api_version: "v1",
    type: "payment.succeeded",
    account_id: account,
    data,
    ...overrides,
  });
  const id = "msg_fixture";
  const r = await POST(
    new Request("https://example.com/api/whop", {
      method: "POST",
      body: body + (tamper ? " " : ""),
      headers: {
        "webhook-id": id,
        "webhook-timestamp": String(Math.floor(+date / 1000)),
        "webhook-signature": webhook.sign(id, date, body),
      },
    }),
  );
  return r.status;
}
let calls = 0;
globalThis.fetch = async (url, options) => {
  assert.equal(url, "https://workflow.invalid/");
  const body = JSON.parse(options.body);
  assert.equal(body.event, "audit_paid");
  assert.equal(body.sourcePage, "/business-checkup");
  assert.equal(body.intakePath, "/business-checkup/intake");
  assert.equal(body.receipt, data.id);
  assert.equal(options.headers["Idempotency-Key"], data.id);
  assert.equal(body.amount, 299);
  return new Response(null, { status: ++calls === 1 ? 500 : 200 });
};
process.env.WHOP_WEBHOOK_SECRET = "";
assert.equal(await send(), 503);
Object.assign(process.env, {
  WHOP_WEBHOOK_SECRET: key,
  WHOP_ACCOUNT_ID: account,
  GHL_AUDIT_WEBHOOK_URL: "https://workflow.invalid/",
});
assert.equal(await send({}, true), 401);
assert.equal(await send({}, false, new Date(Date.now() - 600000)), 401);
for (const type of ["payment.failed", "payment.canceled"])
  assert.equal(await send({ type }), 204);
assert.equal(await send({ account_id: "biz_other" }), 204);
assert.equal(await send({ api_version: "v2" }), 400);
assert.equal(await send({ account_id: null, type: "payment.pending" }), 204);
for (const account_id of [undefined, null, account]) {
  for (const inner of [undefined, null, "biz_other"]) {
    assert.equal(
      await send({ account_id, data: { ...data, account_id: inner } }),
      422,
    );
  }
}
assert.equal(
  await send({ data: { ...data, line_items: [{ variant_id: "plan_other" }] } }),
  204,
);
for (const change of [
  { currency: "cad" },
  { billing_reason: "subscription_cycle" },
  { refunded_amount: { amount: "50.00" } },
  { refunded_at: new Date().toISOString() },
  { line_items: [{ ...data.line_items[0], quantity: 2 }] },
  { status: "pending" },
  { substatus: "refunded" },
  { total: { ...subtotal, amount: "1.00" } },
  { subtotal: { ...subtotal, currency: "cad" } },
])
  assert.equal(await send({ data: { ...data, ...change } }), 422);
assert.equal(calls, 0);
assert.equal(await send({ account_id: null }), 502);
assert.deepEqual(
  await Promise.all([send({ account_id: undefined }), send()]),
  [204, 204],
);
assert.equal(await send(), 204);
assert.equal(calls, 2);
console.log(
  "Whop signature, payment filtering, failed delivery, retry and deduplication passed.",
);
process.env.WHOP_CHECKOUT_KEY = "fixture-only";
const hosted = "https://whop.com/checkout/ch_fixture/";
let metadata;
globalThis.fetch = async (url, options) => {
  assert.equal(url, "https://api.whop.com/api/v1/checkout_configurations");
  const session = JSON.parse(options.body);
  assert.equal(session.variant_id, content.audit.planId);
  assert.equal(
    session.redirect_url,
    "https://aurexbusinesslab.com/business-checkup/intake",
  );
  metadata = session.metadata;
  return Response.json({
    account_id: account,
    id: "ch_fixture",
    purchase_url: hosted,
  });
};
function optIn(change = {}) {
  return checkout(
    new Request("https://example.com/api/checkup-checkout", {
      method: "POST",
      headers: {
        Origin: "https://example.com",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phone: "(662) 555-0100",
        email: data.customer_email,
        consent: true,
        ...change,
      }),
    }),
  );
}
assert.equal((await optIn({ consent: false })).status, 400);
assert.equal((await optIn({ phone: "911" })).status, 400);
assert.equal((await optIn({ variant_id: "plan_bad" })).status, 400);
assert.equal(metadata, undefined);
assert.deepEqual(await (await optIn()).json(), {
  url: hosted,
  id: "ch_fixture",
});
let delivered;
globalThis.fetch = async (url, options) => {
  delivered = JSON.parse(options.body);
  return new Response(null, { status: 200 });
};
let sequence = 0;
for (const [info, expected] of [
  [metadata, true],
  [undefined, false],
  [{ ...metadata, checkup_consent: "" }, false],
  [{ ...metadata, checkup_buyer: "another" }, false],
  [{ ...metadata, checkup_opted_at: "2020-01-01T00:00:00.000Z" }, false],
]) {
  const id = "pay_sample" + ++sequence;
  assert.equal(
    await send({
      data: { ...data, id, metadata: info, customer_phone: "+16625550111" },
    }),
    204,
  );
  assert.equal(delivered.receipt, id);
  assert.equal(delivered.event, expected ? "audit_paid_sms" : "audit_paid");
  assert.equal(delivered.smsPhone, expected ? "+16625550100" : undefined);
}
console.log("Opt-in checkout and consent isolation passed.");
const page = "/business-checkup/roofing";
globalThis.fetch = async (_, options) => {
  metadata = JSON.parse(options.body).metadata;
  return Response.json({
    account_id: account,
    id: "ch_fixture",
    purchase_url: hosted,
  });
};
const videoSession = "1798651200000.aca67161-bc84-4b6c-93d4-463c542c69df";
const emailOnly = await checkout(
  new Request("https://example.com/api/checkup-checkout", {
    method: "POST",
    headers: {
      Origin: "https://example.com",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      consent: false,
      page,
      videoSession,
      campaign: {
        utm_source: "facebook",
        utm_campaign: "Roof repairs",
        fbclid: "Aa_Bb-91",
        checkup_sms: "v1",
        email: "test@example.com",
        utm_term: "test@example.com",
      },
    }),
  }),
);
assert.equal(emailOnly.status, 200);
assert.deepEqual(await emailOnly.json(), { url: hosted, id: "ch_fixture" });
assert.deepEqual(metadata, {
  checkup_page: page,
  abl_visit: videoSession,
  utm_source: "facebook",
  utm_campaign: "Roof repairs",
  fbclid: "Aa_Bb-91",
});
let purchases = 0;
globalThis.fetch = async (_, options) => {
  purchases++;
  delivered = JSON.parse(options.body);
  return new Response(null, { status: 204 });
};
const paid = {
  data: {
    ...data,
    id: "pay_roofing",
    metadata,
    billing_reason: "one_time",
    currency: "usd",
    refunded_amount: { amount: "0.00" },
  },
};
assert.equal(await send(paid), 204);
assert.equal(await send(paid), 204);
assert.equal(purchases, 1);
assert.equal(jobs.length, 1);
await jobs[0]();
assert.equal(sales.length, 1);
assert.match(sales[0][0], /^[a-f0-9]{64}$/);
assert.equal(sales[0][1], videoSession);
assert.equal(delivered.abl_visit, undefined);
assert.equal(delivered.checkoutPage, page);
assert.equal(delivered.event, "audit_paid");
assert.equal(delivered.fbclid, "Aa_Bb-91");
assert.equal(delivered.utm_campaign, "Roof repairs");
assert.equal(delivered.smsPhone, undefined);
assert.equal(delivered.amount, 299);
assert.equal(delivered.currency, "USD");
console.log(
  "Signed roofing payment, campaign attribution and email-only checkout passed.",
);

// Simulate a fresh thank-you bundle on every visit with persistent browser storage.
process.env.NEXT_PUBLIC_META_PIXEL_ID = "123456789";
const events = [];
globalThis.window = {
  location: { origin: "https://preview.example.com" },
  fbq: (...args) => events.push(args),
};
function browserStorage() {
  const entries = new Map();
  return {
    setItem: (k, v) => entries.set(k, v),
    getItem: (k) => entries.get(k) ?? null,
    removeItem: (k) => entries.delete(k),
  };
}
globalThis.sessionStorage = browserStorage();
globalThis.localStorage = browserStorage();
const analytics = await load("src/lib/analytics.ts");
const loadReturn = () =>
  load("src/lib/checkup-return.ts", {
    "@/content/audit": content,
    "@/lib/analytics": analytics,
  });
delete process.env.NEXT_PUBLIC_CHECKUP_TEST_PLAN;
delete process.env.NEXT_PUBLIC_WHOP_EMBED_PURCHASE_SOURCE;
const owned = await loadReturn();
const success = new URLSearchParams("status=succeeded&payment=pay_example");
owned.measureReturn(success);
assert.equal(owned.checkoutReturnUrl().search, "");
assert.deepEqual(events, []);
process.env.NEXT_PUBLIC_WHOP_EMBED_PURCHASE_SOURCE = "site";
const site = await loadReturn();
const query = site.checkoutReturnUrl().searchParams;
query.set("payment", "pay_example");
site.measureReturn(success);
for (const status of ["failed", "canceled", "processing", "", "success"]) {
  query.set("status", status);
  site.measureReturn(query);
}
query.set("status", "succeeded");
query.set("payment", "sint_setup");
site.measureReturn(query);
query.set("payment", "pay_example");
assert.deepEqual(events, []);
site.measureReturn(query);
(await loadReturn()).measureReturn(query);
const restored = site.checkoutReturnUrl().searchParams;
restored.set("payment", "pay_example");
restored.set("status", "succeeded");
(await loadReturn()).measureReturn(restored);
assert.deepEqual(events, [
  [
    "track",
    "Purchase",
    { value: 299, currency: "USD" },
    { eventID: "pay_example" },
  ],
]);
process.env.NEXT_PUBLIC_CHECKUP_TEST_PLAN = "plan_test";
const sandbox = await loadReturn();
assert.equal(
  sandbox.hostedCheckout,
  "https://sandbox.whop.com/checkout/plan_test/",
);
restored.set("payment", "pay_sandbox");
sandbox.measureReturn(restored);
assert.equal(events.length, 1);
console.log(
  "Whop default, site Purchase guard across reloads and restores, and sandbox isolation passed.",
);

// Exercise the real npm loader with a simulated hosted runtime. No network or cards.
globalThis.document = { querySelector: () => null };
let environment, options, mounted, destroyed;
const redirects = [];
window.location.replace = (url) => redirects.push(new URL(url));
window.WhopElements = (config) => {
  environment = config.environment;
  return {
    checkout: {
      create(input) {
        options = input;
        return {
          create(name, callbacks) {
            assert.equal(name, "checkout");
            return {
              mount() {
                callbacks.onReady();
              },
            };
          },
          destroy() {
            destroyed = true;
          },
        };
      },
    },
  };
};
for (const mode of [owned, site, sandbox]) {
  const { mountCheckout } = await load(
    "src/components/audit/whop-elements.ts",
    {
      ...imports,
      "@/lib/checkup-return": mode,
    },
  );
  const controller = new AbortController();
  mounted = destroyed = false;
  await mountCheckout(
    {},
    {
      id: "ch_fixture",
      url: hosted,
      roofing: true,
      campaign: { utm_source: "facebook" },
    },
    {
      onReady() {
        mounted = true;
      },
      onError: assert.fail,
    },
    controller.signal,
  );
  assert.equal(mounted, true);
  assert.equal(options.metadata, undefined);
  if (mode === sandbox) {
    assert.equal(environment, "sandbox");
    assert.equal(options.plan, "plan_test");
    assert.equal(options.checkoutConfiguration, undefined);
    assert.equal(options.attribution, undefined);
    assert.equal((await optIn()).status, 503);
  } else {
    assert.equal(environment, "production");
    assert.equal(options.checkoutConfiguration, "ch_fixture");
    assert.equal(options.attribution.utmSource, "facebook");
    assert.equal(options.attribution.source, "roofing");
  }
  const before = redirects.length;
  options.onComplete({ result: "setup", setupIntentId: "sint_example" });
  assert.equal(redirects.length, before);
  for (let i = 0; i < 2; i++)
    options.onComplete({ result: "payment", paymentId: "pay_flow" });
  assert.equal(redirects.length, before + 1);
  const redirect = redirects.at(-1);
  assert.equal(redirect.origin, window.location.origin);
  assert.equal(redirect.pathname, "/checkup/thank-you");
  assert.equal(mode.returnState(redirect.searchParams), "succeeded");
  mode.measureReturn(redirect.searchParams);
  mode.measureReturn(redirect.searchParams);
  controller.abort();
  assert.equal(destroyed, true);
}
assert.equal(events.length, 2);
assert.equal(events[1][3].eventID, "pay_flow");
console.log(
  "Whop loader, configuration ID, sandbox plan, completion and cleanup passed.",
);
