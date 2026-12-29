import { test, expect } from "@playwright/test";
import { blockGoogleTracking, googleCommands } from "./analytics-helpers";
import { fillContact, submitContact } from "./form-helpers";
test.beforeEach(async ({ page }) => blockGoogleTracking(page));
test("confirmed submission emits no sale, booking or revenue", async ({
  page,
}) => {
  await page.goto("/contact");
  expect(
    (await googleCommands(page)).some(([, n]) => n === "contact_submit"),
  ).toBe(false);
  await fillContact(page);
  await page.route("**/api/leads", (route) =>
    route.fulfill({ json: { success: true, receipt: "analytics-fixture" } }),
  );
  await submitContact(page);
  await expect
    .poll(
      async () =>
        (await googleCommands(page)).filter(([, n]) => n === "contact_submit")
          .length,
    )
    .toBe(1);
  const commands = await googleCommands(page);
  expect(JSON.stringify(commands)).not.toMatch(
    /alex@example|6625550100|17000|purchase|calendar_booked/,
  );
  await page.reload();
  await expect(page.locator("#google-tag-config")).toHaveCount(1);
  expect(
    (await googleCommands(page)).filter(([, n]) => n === "contact_submit"),
  ).toHaveLength(0);
});
test("failed submission never emits a conversion", async ({ page }) => {
  await page.goto("/contact");
  await fillContact(page);
  await page.route("**/api/leads", (route) =>
    route.fulfill({
      status: 503,
      json: { success: false, message: "Unavailable" },
    }),
  );
  await submitContact(page);
  await expect(page.getByRole("status")).toHaveText("Unavailable");
  expect(
    (await googleCommands(page)).some(([, n]) =>
      ["contact_submit", "lead_submit_success", "conversion"].includes(
        String(n),
      ),
    ),
  ).toBe(false);
});
test("audit CTA and project view use consistent event names", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "$299 Business Checkup", exact: true })
    .first()
    .click();
  await expect
    .poll(async () =>
      (await googleCommands(page)).some(([, n]) => n === "audit_cta_click"),
    )
    .toBe(true);
  await page.goto("/work/norton-equipment");
  await expect
    .poll(async () =>
      (await googleCommands(page)).some(([, n]) => n === "project_view"),
    )
    .toBe(true);
});

test("opening checkout only measures intent", async ({ page }) => {
  await page.goto("/business-checkup");
  const checkout = page
    .getByRole("link", { name: "Get my $299 Business Checkup" })
    .first();
  await checkout.evaluate((el) =>
    el.addEventListener("click", (e) => e.preventDefault()),
  );
  await checkout.click();
  await expect
    .poll(
      async () =>
        (await googleCommands(page)).filter(
          ([, name]) => name === "begin_checkout",
        ).length,
    )
    .toBe(1);
  expect(JSON.stringify(await googleCommands(page))).not.toMatch(
    /purchase|audit_paid|conversion/,
  );
});
test("intake requires permission, preserves details on failure and cannot record a sale", async ({
  page,
}) => {
  await page.goto("/business-checkup/intake");
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    /noindex/,
  );
  await fillContact(page);
  await page.locator("#serviceArea").fill("Tupelo");
  await page.locator("#primaryService").fill("Repairs");

  const submit = page.getByRole("button", { name: "Send Checkup details" });
  await submit.click();
  await expect(page.locator("#authorization-error")).toBeVisible();
  await page.getByRole("checkbox").check();
  await submit.click();
  await expect(page.locator("#textNumber-error")).toBeVisible();
  await page
    .getByRole("button", { name: "Use the call number for texts" })
    .click();
  await expect(page.locator("#textNumber")).toHaveValue("6625550100");
  await page.locator("#textNumber").fill("6625550111");
  await page.locator("#newLeads").fill("40");
  await page.locator("#leadsWon").fill("41");
  await submit.click();
  await expect(page.locator("#leadsWon-error")).toBeVisible();
  await page.locator("#leadsWon").fill("10");
  await expect(page.locator(".buyer-rate")).toContainText("25%");
  await page.locator("#firstSaleUsd").fill("$1,000");
  await page.locator("#adSpendUsd").fill("0");
  let attempts = 0;
  await page.route("**/api/leads", (route) => {
    const data = route.request().postDataJSON();
    expect(data.sourcePage).toBe("/business-checkup/intake");
    expect(data.textNumber).toBe("6625550111");
    expect(data).toMatchObject({
      newLeads: "40",
      leadsWon: "10",
      firstSaleUsd: "1000",
      adSpendUsd: "0",
    });
    expect(data.lifetimeValueUsd).toBeUndefined();
    return ++attempts === 1
      ? route.fulfill({
          status: 502,
          json: { success: false, message: "Unavailable" },
        })
      : route.fulfill({ json: { success: true, receipt: "fixture" } });
  });
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Unavailable");
  await expect(page.locator("#textNumber")).toHaveValue("6625550111");
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Details received");
  expect(JSON.stringify(await googleCommands(page))).not.toMatch(
    /purchase|audit_paid|conversion|contact_submit|alex@example/,
  );
});
test("checkout stays direct unless the buyer requests one confirmation text", async ({
  page,
}) => {
  await page.goto("/business-checkup");
  const block = page.locator(".buyer-checkout").first();
  const box = block.getByRole("checkbox");
  await expect(box).not.toBeChecked();
  await box.check();
  await block.getByLabel("US mobile number").fill("6625550100");
  await block.getByLabel("Email you’ll use at Whop").fill("buyer@example.com");
  await page.route("**/api/checkup-checkout", (route) => {
    expect(route.request().postDataJSON()).toEqual({
      consent: true,
      phone: "6625550100",
      email: "buyer@example.com",
    });
    return route.fulfill({ status: 503, body: "" });
  });
  await block.getByRole("button", { name: "Continue to Whop" }).click();
  await expect(block.getByRole("alert")).toBeVisible();
  await box.uncheck();
  await expect(block.getByRole("link", { name: /Get my/ })).toHaveAttribute(
    "href",
    "https://whop.com/checkout/plan_uid6VpzUqBsdG/",
  );
  expect(JSON.stringify(await googleCommands(page))).not.toMatch(
    /buyer@example|6625550100/,
  );
});
