import { expect, test } from "@playwright/test";
import { audit } from "../src/content/audit";
import { blockGoogleTracking } from "./analytics-helpers";

test.beforeEach(async ({ page }) => {
  await blockGoogleTracking(page);
  await page.goto(audit.path + "/roofing?utm_source=fixture");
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
  await expect(page.locator("dl dd")).toHaveCount(7);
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
    await expect(page.locator("#order a")).toHaveAttribute("href", audit.checkout);
  });
});
