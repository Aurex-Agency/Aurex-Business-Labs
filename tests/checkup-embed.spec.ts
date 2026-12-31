import { test, expect, type Page } from "@playwright/test";
import { audit, creditLine, guarantee } from "../src/content/audit";
import { blockGoogleTracking } from "./analytics-helpers";

const sdk = "https://cdn.whop.com/elements/amber/elements.js";
const fixture = `
  window.WhopElements = ({ environment }) => ({
    checkout: { create(options) {
      return {
        create(name, events) {
          return { mount(host) {
            const button = document.createElement("button");
            button.textContent = "Simulate checkout";
            button.dataset.input = JSON.stringify({ environment, name, options });
            button.addEventListener("click", () => options.onComplete({
              result: "payment", paymentId: "pay_fixture", sessionId: "chs_fixture"
            }));
            host.append(button);
            events.onReady();
          }};
        },
        destroy() { window.destroyed = true; }
      };
    }}
  });
`;

test.beforeEach(async ({ page }) => {
  await blockGoogleTracking(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/roofing-watch", (route) =>
    route.fulfill({ status: 204 }),
  );
  await page.route("**/api/checkup-checkout", (route) =>
    route.fulfill({
      json: { id: "ch_fixture", url: "https://whop.com/checkout/ch_fixture/" },
    }),
  );
});

async function useFixture(page: Page) {
  await page.route(sdk, (route) =>
    route.fulfill({ contentType: "application/javascript", body: fixture }),
  );
}

for (const path of ["/", audit.path, audit.path + "/roofing"]) {
  test(
    "checkout loads on demand and restores focus on " + path,
    async ({ page }) => {
      await useFixture(page);
      await page.goto(path);
      const buy = page.locator(".buyer-checkout > .au-btn").first();
      await expect(buy).toHaveAttribute("href", audit.checkout);
      await expect(page.locator("script[data-whop-elements]")).toHaveCount(0);
      await buy.focus();
      await buy.press("Enter");
      const modal = page.getByRole("dialog");
      const simulated = modal.getByText("Simulate checkout");
      await expect(simulated).toBeVisible();
      const input = JSON.parse((await simulated.getAttribute("data-input"))!);
      expect(input.environment).toBe("production");
      expect(input.name).toBe("checkout");
      expect(input.options.returnUrl).toContain("/checkup/thank-you");
      if (path.endsWith("/roofing")) {
        expect(input.options.checkoutConfiguration).toBe("ch_fixture");
        expect(input.options.metadata).toBeUndefined();
      } else expect(input.options.plan).toBe(audit.planId);
      await expect(modal).toContainText(creditLine);
      await expect(modal).toContainText(guarantee.button);
      await expect(
        modal.getByRole("link", { name: /Prefer to pay/ }),
      ).toBeVisible();
      expect(
        await modal.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await page.keyboard.press("Escape");
      await expect(modal).toHaveCount(0);
      await expect(buy).toBeFocused();
      await buy.click();
      await modal.getByRole("button", { name: "Close checkout" }).click();
      await expect(buy).toBeFocused();
    },
  );
}

test("SMS uses the same configuration on-site and on Whop, without contact data in the URL", async ({
  page,
}) => {
  await useFixture(page);
  await page.goto(audit.path + "/roofing?utm_source=fixture");
  const order = page.locator("#order");
  await order.getByRole("checkbox").check();
  await order.getByLabel("US mobile number").fill("6625550100");
  await order.getByLabel("Email you’ll use at Whop").fill("buyer@example.com");
  await order.getByRole("button", { name: "Continue to Whop" }).click();
  const modal = page.getByRole("dialog");
  const button = modal.getByText("Simulate checkout");
  await expect(button).toBeVisible();
  const data = (await button.getAttribute("data-input"))!;
  expect(data).not.toMatch(/buyer|6625550100/);
  expect(JSON.parse(data).options).toMatchObject({
    checkoutConfiguration: "ch_fixture",
    attribution: { utmSource: "fixture", source: "roofing" },
  });
  await expect(
    modal.getByRole("link", { name: /Prefer to pay/ }),
  ).toHaveAttribute(
    "href",
    "https://whop.com/checkout/ch_fixture/?source=roofing&utm_source=fixture",
  );
  await button.click();
  await expect(page).toHaveURL(
    /checkup\/thank-you\?.*status=succeeded&payment=pay_fixture/,
  );
  await expect(
    page.getByRole("link", { name: "Fill out my intake form" }),
  ).toHaveAttribute("href", audit.path + "/intake");
  expect(page.url()).not.toMatch(/buyer|6625550100/);
});

test("script failure exposes a prominent hosted fallback", async ({ page }) => {
  await page.route(sdk, (route) => route.abort());
  await page.goto(audit.path);
  await page.locator(".buyer-checkout > .au-btn").first().click();
  const modal = page.getByRole("dialog");
  await expect(modal.getByRole("alert")).toBeVisible();
  const link = modal.getByRole("link", { name: /Prefer to pay/ });
  await expect(link).toHaveAttribute("href", audit.checkout);
  await expect(link).toHaveAttribute("data-error", "true");
});

for (const status of ["failed", "canceled", "processing", "succeeded", ""]) {
  test(
    "checkout return handles " + (status || "missing status"),
    async ({ page }) => {
      await page.goto(
        "/checkup/thank-you?payment=pay_fixture&status=" + status,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
      if (status === "succeeded") {
        await expect(
          page.getByRole("link", { name: "Fill out my intake form" }),
        ).toBeVisible();
        await expect(page.locator("main")).toContainText(guarantee.button);
      } else if (status === "failed" || status === "canceled") {
        await expect(page.getByRole("heading", { level: 1 })).toContainText(
          "didn’t go through",
        );
        await expect(
          page.getByRole("link", { name: "Back to checkout" }),
        ).toHaveAttribute("href", audit.path + "#order");
      } else await expect(page.locator("main")).toContainText("can’t confirm");
    },
  );
}

test("a canceled roofing session returns to the original order section", async ({
  page,
}) => {
  await page.goto("/checkup/thank-you?from=roofing&status=canceled");
  await expect(
    page.getByRole("link", { name: "Back to checkout" }),
  ).toHaveAttribute("href", audit.path + "/roofing#order");
});
test("a nonresponsive checkout times out and stays closable", async ({
  page,
}) => {
  await page.clock.install();
  await page.route(sdk, (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: fixture.replace("events.onReady();", ""),
    }),
  );
  await page.goto(audit.path);
  await page.locator(".buyer-checkout > .au-btn").first().click();
  const modal = page.getByRole("dialog");
  await expect(modal.getByText("Simulate checkout")).toBeVisible();
  await page.clock.fastForward(16000);
  await expect(modal.getByRole("alert")).toBeVisible();
  await expect(
    modal.getByRole("link", { name: /Prefer to pay/ }),
  ).toHaveAttribute("href", audit.checkout);
  await modal.getByRole("button", { name: "Close checkout" }).click();
  await expect(modal).toHaveCount(0);
});
