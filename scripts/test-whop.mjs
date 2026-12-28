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
const { POST } = await load("src/app/api/whop/route.ts", {
  "@/content/audit": content,
});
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
