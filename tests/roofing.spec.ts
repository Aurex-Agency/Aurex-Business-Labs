import { expect, test } from "@playwright/test";
import { audit, guarantee } from "../src/content/audit";
import { blockGoogleTracking } from "./analytics-helpers";

const credit =
  "Take the next step within 30 days and your $299 is credited 100%.";
const videoPath = "/videos/roofing/checkup-720p.mp4";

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

test("the roofing credit only appears at checkout and setup prices stay off the page", async ({
  page,
}) => {
  await expect(page.locator("header")).not.toContainText(credit);
  await expect(page.locator(".buyer-checkout > a + small")).toHaveText([
    credit,
    credit,
  ]);
  const faq = page.locator("#questions");
  await faq.getByText("How does the setup credit work?").click();
  await expect(faq.getByText(/credit 100% of your/)).toHaveText(
    "If you take the next step within 30 days, we'll credit 100% of your $299 Business Checkup payment toward setup.",
  );
  await faq.getByText("What’s the refund policy?").click();
  await expect(faq.getByText(guarantee.page, { exact: true })).toBeVisible();
  await expect(page.locator(".buyer-guarantee > span:last-child")).toHaveText([
    guarantee.button,
    guarantee.button,
  ]);
  expect(await page.content()).not.toMatch(/\$(?:2,?[25]00|300)\b/);
  const schema = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  expect(schema.join(" ")).toContain(videoPath);
  expect(schema.join(" ")).not.toMatch(/\b(?:2500|2200)\b/);
});

for (const height of [844, 664]) {
  test(`the full roofing hero offer fits a 390x${height} viewport`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height });
    await page.evaluate(() => document.fonts.ready);
    for (const item of [
      page.getByText("Attention roofing company owners"),
      page.getByText(
        "Running ads? Counting on referrals? Ready to grow but unsure where to start?",
      ),
      page.getByText(
        "Before you spend more on marketing, I’ll show you how your roofing company stacks up against local competitors, where you could be losing jobs and what I’d fix first.",
      ),
      page.locator("#order").getByRole("link", { name: /Get my/ }),
      page.locator("#order").getByText(credit),
      page.locator("#order").getByText(/One payment/),
    ]) {
      await expect(item).toBeVisible();
      await expect(item).toBeInViewport({ ratio: 1 });
    }
    if (height === 844) {
      await expect(page.locator("#order .buyer-guarantee")).toBeInViewport({
        ratio: 1,
      });
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
}

test("the giveaway costs stay separate from system-wide tracked revenue", async ({
  page,
}) => {
  const campaign = page.locator("#campaign");
  await expect(campaign).toContainText("Shurden’s Roofing");
  await expect(campaign.locator("dd")).toHaveText(["$250", "About $8,000"]);
  const system = campaign.getByRole("complementary", {
    name: "Roofing system results",
  });
  await expect(system).toContainText("Tracked revenue");
  await expect(system).toContainText("$500K+");
  await expect(system).toContainText(
    "can’t be attributed to the giveaway alone",
  );
  await expect(system).not.toContainText("Shurden");
  await expect(campaign).not.toContainText("$280,000");
  await expect(campaign).toContainText("unusual result for one client");
  await expect(campaign).toContainText("Running a campaign is separate");
  await expect(campaign.locator("dl")).not.toContainText("$500K");
});

test("roofing visitors can watch the Checkup and both interviews with captions", async ({
  page,
}) => {
  const vsl = page.locator("main section").first().locator("video");
  const play = page.getByRole("button", { name: /Play the Business Checkup/ });
  await expect(vsl).toHaveAttribute("src", videoPath);
  await expect(vsl).toHaveAttribute("poster", "/videos/roofing/checkup.webp");
  await expect(vsl).toHaveJSProperty("controls", false);
  await expect(vsl).toHaveCSS("opacity", "0");
  await expect(play).toHaveCount(1);
  await play.click();
  await expect(play).toHaveCount(0);
  await expect(vsl).toHaveJSProperty("controls", true);
  await expect(vsl).toHaveJSProperty("playsInline", true);
  await expect(vsl).toHaveJSProperty("muted", false);
  await expect(vsl.locator("track")).toHaveAttribute(
    "src",
    "/videos/roofing/checkup.vtt",
  );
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

test("keyboard playback leaves native controls available for replay", async ({
  page,
}) => {
  const video = page.locator("main video").first();
  await page
    .getByRole("button", { name: /Play the Business Checkup/ })
    .press("Enter");
  await expect(video).toBeFocused();
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  await video.evaluate((v: HTMLVideoElement) => {
    v.currentTime = v.duration - 0.3;
  });
  await expect(video).toHaveJSProperty("ended", true);
  await expect(video).toHaveJSProperty("controls", true);
  await expect(page.locator(".roof-play")).toHaveCount(0);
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
  await expect(checkout.locator(".buyer-proceed + small")).toHaveText(credit);
  await expect(checkout.getByText(credit)).toHaveCount(1);
  await expect(checkout.locator(".buyer-sms .buyer-guarantee")).toContainText(
    guarantee.button,
  );
  await expect(checkout.locator(".buyer-guarantee")).toHaveCount(1);
  await expect(
    checkout.getByRole("textbox", { name: /US mobile/ }),
  ).toBeVisible();
  await checkout.getByRole("checkbox").uncheck();
  await expect(buy).toHaveAttribute("href", audit.checkout);
  await expect(page.locator("#inside dl dd")).toHaveCount(7);
  await page.getByText("Do I have to get on a sales call?").click();
  const answer = page.getByText(/first 20 minutes/);
  await expect(answer).toBeVisible();
  await expect(answer).toContainText("without a sales call");
  await expect(answer).toContainText("complimentary 30-minute review call");
  await expect(answer).toContainText(
    "In the last 10, I’ll offer you my services if we’re a fit.",
  );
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
    await expect(page.locator("#order a.au-btn")).toHaveAttribute(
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
              json: {
                id: "ch_fixture",
                url: audit.checkout + "?session=fixture",
              },
            });
      });
      if (mode === "sms") {
        await order.getByRole("checkbox").check();
        await order.getByLabel("US mobile number").fill("6625550100");
        await order
          .getByLabel("Email you’ll use at Whop")
          .fill("buyer@example.com");
        await order.getByRole("button", { name: "Continue to Whop" }).click();
      } else await order.getByRole("link", { name: /Get my/ }).click();
      const modal = page.getByRole("dialog");
      await expect(modal).toContainText(guarantee.button);
      await expect(modal).toContainText(credit);
      await modal.getByRole("link", { name: /Prefer to pay/ }).click();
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
