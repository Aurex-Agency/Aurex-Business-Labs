import { expect, test } from "@playwright/test";
import { audit } from "../src/content/audit";
import { blockGoogleTracking } from "./analytics-helpers";

test.beforeEach(async ({ page }) => {
  await blockGoogleTracking(page);
  await page.goto(audit.path + "/roofing?utm_source=fixture");
});

test("owners can check fit and read Kalob’s note without a gate", async ({
  page,
}) => {
  await expect(
    page.getByText("Attention roofing company owners"),
  ).toBeVisible();
  await page.getByRole("link", { name: "Who it’s for" }).click();
  await expect(page).toHaveURL(/utm_source=fixture#fit$/);
  const fit = page.locator("#fit");
  await expect(fit.getByRole("listitem")).toHaveCount(6);
  await expect(fit).toContainText("Google or Facebook ads");
  await expect(fit).toContainText("referrals and storm season");
  await expect(page.locator("#note-title")).toContainText("$" + audit.price);
  await expect(
    page.getByRole("img", { name: "Kalob Adair", exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('main a[href="' + audit.checkout + '"]'),
  ).toHaveCount(2);
});

test("the giveaway separates ad spend, total cost and collected revenue from Checkup results", async ({
  page,
}) => {
  const campaign = page.locator("#campaign");
  await expect(campaign).toContainText("Shurden’s Roofing");
  await expect(campaign.locator("dd")).toHaveText([
    "$250",
    "About $8,000",
    "$280,000",
  ]);
  await expect(campaign).toContainText("Collected roofing revenue");
  await expect(campaign).toContainText("jobs traced to giveaway leads");
  await expect(campaign).toContainText("unusual result for one client");
  await expect(campaign).toContainText("Running a campaign is separate");
  await expect(campaign).not.toContainText("$500K");
});

test("roofing visitors can watch the Checkup and both interviews with captions", async ({
  page,
}) => {
  const vsl = page.locator("main section").first().locator("video");
  await page.getByRole("button", { name: /Play the Business Checkup/ }).click();
  await expect
    .poll(() => vsl.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  await expect(vsl.locator('track[kind="captions"]')).toHaveCount(1);
  for (const company of ["Shurden’s Roofing", "Swanky Balloon Co."]) {
    const story = page.getByRole("link", {
      name: "Watch " + company,
      exact: false,
    });
    await story.click();
    const modal = page.getByRole("dialog", { name: company + " testimonial" });
    await expect(modal).toBeVisible();
    const movie = modal.locator("video");
    await expect
      .poll(() => movie.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0);
    await expect(movie.locator('track[kind="captions"]')).toHaveCount(1);
    expect(await vsl.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(modal).not.toBeVisible();
    await expect(story).toBeFocused();
  }
});

test("mobile roofing ad keeps one pay-first offer and an optional SMS path", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator('header a[href="#order"]').click();
  await expect(page).toHaveURL(/utm_source=fixture#order$/);
  const checkout = page.locator("#order");
  const buy = checkout.getByRole("link", {
    name: "Get my $299 Business Checkup",
  });
  await expect(buy).toBeInViewport();
  await expect(buy).toHaveAttribute("href", audit.checkout);
  await checkout.getByRole("checkbox").check();
  await expect(
    checkout.getByRole("textbox", { name: /US mobile/ }),
  ).toBeVisible();
  await checkout.getByRole("checkbox").uncheck();
  await expect(buy).toHaveAttribute("href", audit.checkout);
  await expect(page.locator("#inside dl dd")).toHaveCount(7);
  await page.getByText("Do I have to get on a sales call?").click();
  await expect(page.getByText(/first 20 minutes/)).toBeVisible();
  await page
    .getByRole("link", { name: "Explore the full sample report" })
    .click();
  await expect(page).toHaveURL(new RegExp(audit.path + "/sample$"));
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("roofing video controls, interviews and payment remain accessible", async ({
    page,
  }) => {
    await expect(page.locator("main video[controls]").first()).toBeVisible();
    await expect(page.locator(".roof-play")).toBeHidden();
    await expect(page.locator('a[href$=".mp4"]')).toHaveCount(2);
    await expect(page.locator("#order a")).toHaveAttribute(
      "href",
      audit.checkout,
    );
  });
});

for (const mode of ["direct", "sms", "fallback"]) {
  test(
    "roofing checkout preserves ad attribution without leaking form fields: " +
      mode,
    async ({ page }) => {
      await page.goto(
        audit.path +
          "/roofing?utm_source=facebook&utm_campaign=leaks&fbclid=Qq-113&email=ignore&session=invalid",
      );
      const order = page.locator("#order");
      await page.route("**/api/checkup-checkout", async (route) => {
        const body = route.request().postDataJSON();
        expect(body.page).toBe(audit.path + "/roofing");
        expect(body.consent).toBe(mode === "sms");
        expect(body.campaign).toEqual({
          utm_source: "facebook",
          utm_campaign: "leaks",
          fbclid: "Qq-113",
        });
        return mode === "fallback"
          ? route.fulfill({ status: 503, body: "" })
          : route.fulfill({
              json: { url: audit.checkout + "?session=fixture" },
            });
      });
      if (mode === "sms") {
        await order.getByRole("checkbox").check();
        await order.getByLabel("US mobile number").fill("6625550100");
        await order
          .getByLabel("Email you’ll use at Whop")
          .fill("buyer@example.com");
        await order.getByRole("button", { name: "Continue to Whop" }).click();
      } else await order.getByRole("link").click();
      await expect(page).toHaveURL(/^https:\/\/whop\.com\/checkout\//);
      const url = new URL(page.url());
      expect(Object.fromEntries(url.searchParams)).toEqual({
        ...(mode !== "fallback" && { session: "fixture" }),
        source: "roofing",
        utm_source: "facebook",
        utm_campaign: "leaks",
        fbclid: "Qq-113",
      });
    },
  );
}
