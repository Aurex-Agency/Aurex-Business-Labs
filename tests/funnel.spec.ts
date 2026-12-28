import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { blockGoogleTracking } from "./analytics-helpers";

const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

// Records Meta pixel calls so tests can prove which standard events fire.
async function recordPixel(page: Page) {
  await page.addInitScript(() => {
    const calls: unknown[][] = [];
    Object.assign(window, {
      __pixel: calls,
      fbq: (...args: unknown[]) => calls.push(args),
    });
  });
}
const standardEvents = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { __pixel: unknown[][] }).__pixel.filter(
      (c) => c[0] === "track",
    ),
  );

test.beforeEach(async ({ page }) => {
  await blockGoogleTracking(page);
  await recordPixel(page);
});

test("legacy application redirects to pay-first checkout without firing a conversion", async ({
  page,
}) => {
  await page.goto("/call?utm_source=fixture");
  await expect(page).toHaveURL(/business-checkup[?]utm_source=fixture/);
  await expect(page.locator("form")).toHaveCount(0);
  await expect(page.locator(".au-order a.au-btn")).toHaveAttribute(
    "href",
    /whop.com/,
  );
  expect(await standardEvents(page)).toEqual([]);
});
test("booking confirmation clears personal details and leaves Schedule to GoHighLevel", async ({
  page,
}) => {
  await page.goto(
    "/call/booked?event_start_time=2026-10-15T15:00:00Z&assigned_to=Aurex&invitee_first_name=Alex&invitee_email=alex%40example.com&answer_1=6625550100",
  );
  await expect(page).toHaveURL(/\/call\/booked$/);
  await expect(page.getByText(/^Alex, the calendar invite/)).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: /You’re booked/ }),
  ).toBeVisible();
  await expect(page.getByText(/October 15/)).toBeVisible();
  await page.waitForTimeout(1500);
  // Schedule comes from GoHighLevel; the browser sends Meta nothing here.
  const calls = await page.evaluate(() =>
    JSON.stringify((window as unknown as { __pixel: unknown[][] }).__pixel),
  );
  expect(calls).not.toMatch(/Schedule|calendar_booked/);
  await page.reload();
  await expect(page.getByText("Booked and on the calendar")).toBeVisible();
});

for (const path of ["/call/booked"])
  test(`@a11y ${path}`, async ({ page }) => {
    await page.goto(path);
    expect(
      (await new AxeBuilder({ page }).withTags(tags).analyze()).violations,
    ).toEqual([]);
  });
