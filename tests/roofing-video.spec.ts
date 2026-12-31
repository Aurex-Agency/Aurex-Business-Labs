import { test, expect } from "@playwright/test";
import { blockGoogleTracking } from "./analytics-helpers";

test("the private report never renders visitor data or tracking scripts before login", async ({
  page,
}) => {
  const res = await page.goto("/private/roofing");
  expect(res?.headers()["cache-control"]).toContain("no-store");
  expect(res?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator("script")).toHaveCount(1);
  await expect(page.locator("#app")).toBeHidden();
  expect(await page.locator("script").first().getAttribute("src")).toEqual(
    "/owner/roofing.js",
  );
});

test("roofing progress excludes scrubbing and connects only a random ID to checkout", async ({
  page,
}) => {
  test.skip(
    process.env.NEXT_PUBLIC_ROOFING_ANALYTICS !== "1",
    "Enable the roofing flag at build and test time",
  );
  await blockGoogleTracking(page);
  const snapshots: {
    id: string;
    coverage: string;
    ended: boolean;
    ad: string;
    seconds: number;
    checkout: boolean;
    seeks: number;
  }[] = [];
  await page.route("**/api/roofing-watch", (route) => {
    snapshots.push(route.request().postDataJSON());
    return route.fulfill({ status: 204 });
  });
  await page.goto(
    "/business-checkup/roofing?utm_source=ig&utm_content=120251288181200413&email=hidden&fbclid=private",
  );
  await expect.poll(() => snapshots.length).toBeGreaterThan(0);
  const movie = page.locator("main video").first();
  await movie.evaluate(async (video: HTMLVideoElement) => {
    await video.play();
    await new Promise<void>((resolve) => {
      video.ontimeupdate = () => {
        if (video.currentTime > 1) {
          video.ontimeupdate = null;
          resolve();
        }
      };
    });
    video.currentTime = video.duration - 0.4;
  });
  await expect.poll(() => snapshots.some((s) => s.seeks > 0)).toBe(true);
  const snapshot = snapshots.at(-1)!;
  expect(snapshot.ad).toEqual("120251288181200413");
  expect(snapshot.ended).toBe(false);
  expect(snapshot.coverage.startsWith("1")).toBe(true);
  expect(snapshot.coverage.slice(30, 200)).not.toContain("1");
  expect(snapshot.seconds).toBeLessThan(10);
  expect(JSON.stringify(snapshot)).not.toMatch(/email|hidden|fbclid|private/);
  let id = "";
  await page.route("**/api/checkup-checkout", (route) => {
    id = route.request().postDataJSON().videoSession;
    return route.fulfill({ status: 503 });
  });
  await page
    .locator("#order")
    .getByRole("link", { name: /Get my/ })
    .click();
  await expect.poll(() => id).toBe(snapshot.id);
  await expect.poll(() => snapshots.some((s) => s.checkout)).toBe(true);
  const fallback = page
    .getByRole("dialog")
    .getByRole("link", { name: /Prefer to pay/ });
  await expect(fallback).toHaveAttribute("href", /^https:\/\/whop\.com\//);
  expect(await fallback.getAttribute("href")).not.toContain(snapshot.id);
});

test("GPC suppresses roofing session telemetry", async ({ page }) => {
  await blockGoogleTracking(page);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true }),
  );
  let events = 0;
  await page.route("**/api/roofing-watch", (route) => {
    events++;
    return route.fulfill({ status: 204 });
  });
  await page.goto("/business-checkup/roofing");
  await page.locator(".roof-play").click();
  await expect(page.locator(".roof-play")).toHaveCount(0);
  expect(events).toEqual(0);
});
