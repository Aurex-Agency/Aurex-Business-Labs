import { test, expect } from "@playwright/test";
import { publicRoutes } from "../src/lib/site-config";
import { blockGoogleTracking } from "./analytics-helpers";
import { fillContact, submitContact } from "./form-helpers";
test.beforeEach(async ({ page }) => blockGoogleTracking(page));
for (const path of publicRoutes)
  test(`route ${path}: content, schema and public pricing guardrails`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const r = await page.goto(path);
    expect(r?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://aurexbusinesslab.com${path === "/" ? "" : path}`,
    );
    for (const raw of await page
      .locator('script[type="application/ld+json"]')
      .allTextContents())
      expect(JSON.parse(raw)["@context"]).toBe("https://schema.org");
    const html = await page.content();
    expect(html).not.toMatch(
      /\$17,000|45-Day Core Launch|two new implementation|Great presence\./,
    );
    // The giveaway cost is the only permitted use of this retired price.
    if (path === "/business-checkup/roofing") {
      await expect(page.getByText(/\$8,000/)).toHaveCount(1);
      await expect(
        page
          .locator("#campaign dl div")
          .filter({ hasText: "Total cost including ads and roof" })
          .locator("dd"),
      ).toHaveText("About $8,000");
    } else {
      expect(html).not.toContain("$8,000");
    }
    expect(html).not.toMatch(/roofer[ -]checkup/i);
    expect(errors).toEqual([]);
  });
test("all internal links resolve", async ({ page, request }) => {
  const paths = new Set<string>();
  for (const p of publicRoutes) {
    await page.goto(p);
    for (const href of await page
      .locator('a[href^="/"]')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href")!)))
      paths.add(href.split("#")[0]);
  }
  for (const p of paths)
    expect((await request.get(p)).status(), p).toBeLessThan(400);
});
test("legacy routes redirect without losing campaign parameters", async ({
  request,
}) => {
  for (const [from, to] of [
    ["/approach", "/revenue-capture-system"],
    ["/revenue-website", "/revenue-capture-system"],
    ["/revenue-website/thank-you", "/business-checkup"],
    ["/apply", "/business-checkup"],
    ["/roofer-checkup", "/business-checkup"],
    ["/roofer-checkup/sample", "/business-checkup/sample"],
    ["/roofer-checkup/intake", "/business-checkup/intake"],
    ["/marketing-audit", "/business-checkup"],
  ]) {
    const r = await request.get(`${from}?utm_source=fixture`, {
      maxRedirects: 0,
    });
    expect(r.status()).toBe(301);
    expect(r.headers().location).toBe(`${to}?utm_source=fixture`);
  }
});
test("desktop navigation, project journey and mobile dialog keyboard control", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "Meet Kalob", exact: true })
    .click();
  await expect(page).toHaveURL(/\/about$/);
  await page.goto("/work");
  await expect(page).toHaveURL(/\/work$/);
  await page.getByRole("link", { name: /Norton Equipment Co/ }).click();
  await expect(page).toHaveURL(/\/work\/norton-equipment$/);
  await page.getByRole("link", { name: "Next project" }).click();
  await expect(page).toHaveURL(/\/work\/triple-r-trailers$/);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Site menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Menu", exact: true }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: /Meet Kalob/ })
    .click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("contact form errors, failure recovery and confirmed success", async ({
  page,
}) => {
  await page.goto("/contact");
  await submitContact(page);
  await expect(page.locator("#firstName")).toBeFocused();
  await expect(page.locator("#firstName")).toHaveAttribute(
    "aria-describedby",
    "firstName-error",
  );
  await fillContact(page);
  await page.route("**/api/leads", (route) =>
    route.fulfill({
      status: 502,
      json: { success: false, message: "Delivery failed. Please try again." },
    }),
  );
  await submitContact(page);
  await expect(page.getByRole("status")).toContainText("Delivery failed");
  await expect(page.locator("#email")).toHaveValue("alex@example.com");
  await page.route("**/api/leads", (route) => {
    const data = route.request().postDataJSON();
    expect(data.sourcePage).toBe("/contact");
    expect(data.investmentReady).toBeUndefined();
    return route.fulfill({
      json: { success: true, receipt: "studio-fixture" },
    });
  });
  await submitContact(page);
  await expect(page.getByRole("status")).toContainText("Message received");
  await expect(page.locator("form")).toHaveCount(0);
});
test("production without delivery configuration fails closed", async ({
  request,
}) => {
  const r = await request.post("/api/leads", {
    headers: { "x-real-ip": "studio-fixture" },
    data: {
      firstName: "Synthetic",
      lastName: "Example",
      email: "test@example.com",
      businessName: "Fixture",
      challenge: "A synthetic contact-form test.",
      sourcePage: "/contact",
      startedAt: Date.now() - 10000,
      companyWebsite: "",
    },
  });
  expect(r.status()).toBe(503);
});
test("feeds exclude retired offers", async ({ request }) => {
  for (const p of [
    "/sitemap.xml",
    "/llms.txt",
    "/rss.xml",
    "/robots.txt",
    "/manifest.webmanifest",
  ]) {
    const r = await request.get(p);
    expect(r.status()).toBe(200);
    expect(await r.text()).not.toMatch(
      /17,000|8,000|Great presence|Strategy, Websites/,
    );
  }
  expect((await request.get("/not-real")).status()).toBe(404);
});
for (const width of [375, 768, 1440])
  test(`responsive pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of publicRoutes) {
      await page.goto(path);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      ).toBe(true);
    }
  });
test("audit is the only checkout and uses a fresh Whop session", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("header")
    .getByRole("link", { name: "$299 Business Checkup" })
    .click();
  await expect(page).toHaveURL(/business-checkup$/);
  const links = page.getByRole("link", {
    name: "Get my $299 Business Checkup",
  });
  await expect(links).toHaveCount(2);
  for (const link of await links.all())
    await expect(link).toHaveAttribute(
      "href",
      "https://whop.com/checkout/plan_uid6VpzUqBsdG/",
    );
  await expect(page.locator("form")).toHaveCount(0);
  await page.getByRole("link", { name: "View sample report" }).first().click();
  await expect(page.locator(".report section")).toHaveCount(12);
  await expect(page.locator("#report-links a")).toHaveCount(9);
  await expect(page.locator(".r-compare tbody tr")).toHaveCount(4);
  await expect(page.locator(".grade-index a")).toHaveCount(7);
  await expect(page.locator(".log-row")).toHaveCount(8);
  await page.getByRole("link", { name: "Campaigns", exact: true }).click();
  await expect(page.locator("#campaigns .grade-row")).toHaveCount(3);
});
test("service businesses get the direct checkout, correct setup credit and optional sales call", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".cover .au-btn")).toHaveAttribute(
    "href",
    "https://whop.com/checkout/plan_uid6VpzUqBsdG/",
  );
  for (const copy of [
    "For service businesses",
    "First 20 minutes",
    "Last 10 minutes",
    "$500K+",
    "$1.2M+",
    "Since May 2026",
    "client revenue generated",
    "Local Visibility Engine",
    "I also ran paid ads",
    "75 signups and 66 inspections",
    "aren’t typical",
  ])
    await expect(page.locator("main")).toContainText(copy);
  await page.goto("/local-growth-engine");
  for (const copy of [
    "$2,500",
    "$300",
    "$2,200",
    "$1,500/month",
    "90-day minimum",
    "$2,000 to $3,500/month",
    "one roofer per metro",
    "additional $1,000/month",
    "win-back campaigns",
    "video sales letters",
    "patient follow-up",
  ])
    await expect(page.locator("main")).toContainText(copy);
  await expect(page.locator('a[href*="whop.com"]')).toHaveCount(0);
});
for (const width of [375, 768, 1440])
  test(
    "video dialog is optional, captioned and pauses on escape at " + width,
    async ({ page }) => {
      await page.goto("/");
      await page.setViewportSize({ width, height: 950 });
      const play = page.getByRole("button", { name: /Play Kalob/ });
      await play.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(page.locator("video track")).toHaveAttribute(
        "kind",
        "captions",
      );
      await page.keyboard.press("Escape");
      await expect(play).toBeFocused();
      await expect(page.locator("video")).toHaveJSProperty("paused", true);
    },
  );
test("field notes link to related services", async ({ page }) => {
  await page.goto("/resources");
  await page.getByText("What belongs in an AI brain?").click();
  await page.getByRole("link", { name: /Explore Business Checkup/ }).click();
  await expect(page).toHaveURL(/business-checkup$/);
});
test("buyers can restore business details without saving contact or permission", async ({
  page,
}) => {
  await page.goto("/business-checkup/intake");
  await fillContact(page);
  await page.locator("#serviceArea").fill("Tupelo");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText(/Saved. Return/)).toBeVisible();
  await page.reload();
  await expect(page.locator("#serviceArea")).toHaveValue("Tupelo");
  await expect(page.locator("#email")).toHaveValue("");
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await page.getByRole("button", { name: "Clear saved draft" }).click();
  await page.reload();
  await expect(page.locator("#serviceArea")).toHaveValue("");
});
test("search summaries identify Kalob, the audit and service pages without intake", async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/intake");
  expect(sitemap).not.toContain("/roofer-checkup");
  const summary = await (await request.get("/llms.txt")).text();
  expect(summary).toContain("$299 Business Checkup");
  expect(summary).not.toMatch(/roofer[ -]checkup/i);
  for (const path of [
    "/business-checkup",
    "/local-growth-engine",
    "/business-checkup/sample",
  ])
    expect(sitemap).toContain(path);
  expect(await (await request.get("/rss.xml")).text()).toContain(
    "/resources/local-search-test",
  );
  await page.goto("/business-checkup");
  const graph = JSON.parse(
    await page
      .locator('script[type="application/ld+json"]')
      .first()
      .innerText(),
  )["@graph"];
  expect(graph[0].founder.name).toBe("Kalob Adair");
  expect(graph[1].name).toBe("Business Checkup");
  expect(graph[1].offers.price).toBe(299);
  expect(
    (await request.get("/opengraph-image")).headers()["content-type"],
  ).toBe("image/png");
});

test("Growth Engine examples switch by keyboard and show the handoff to staff", async ({
  page,
}) => {
  await page.goto("/local-growth-engine");
  await expect(page.locator("#example-roofing")).toBeVisible();
  await page.getByText("Dental", { exact: true }).click();
  await expect(page.locator("#example-dental")).toBeVisible();
  await expect(page.locator("#example-roofing")).toBeHidden();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#example-hvac")).toBeVisible();
  await expect(page.locator(".gx-stage")).toHaveCount(6);
  await page.locator(".gx-stage summary").first().click();
  await expect(page.locator(".gx-stage details p").first()).toBeVisible();
  await page.getByRole("link", { name: "View pricing" }).click();
  await expect(page.locator("#pricing")).toBeInViewport();
});
test("Ad management is separate in the public terms, Checkup and search summaries", async ({
  request,
}) => {
  for (const path of [
    "/",
    "/terms",
    "/business-checkup",
    "/local-growth-engine",
    "/llms.txt",
  ]) {
    const body = await (await request.get(path)).text();
    if (path === "/terms") {
      expect(body).toContain(
        "Paid ad management is optional and outside the core retainer.",
      );
      expect(body).not.toMatch(
        /\$(?:300|1,?000|1,?500|2,?000|2,?200|2,?500|3,?500)\b/,
      );
    } else {
      expect(body).toContain(
        "Paid ad management is optional and costs an additional $1,000/month.",
      );
    }
    expect(body).not.toMatch(/standardized paid ads|\$300K\+/i);
  }
});

test("sample report navigation, video and private worksheet", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/business-checkup/sample");
  await page.getByRole("button", { name: /Watch overview/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".report-video video")
        .evaluate((e: HTMLVideoElement) => e.duration),
    )
    .toBe(56);
  await page.keyboard.press("Escape");
  await page.locator(".report-menu button").click();
  await page.getByRole("link", { name: "Sales numbers" }).click();
  await expect(page.locator("#sales h2")).toBeInViewport();
  const fields = page.locator(".r-fields input");
  for (const [i, value] of ["20", "10", "8", "6", "3", "15000"].entries())
    await fields.nth(i).fill(value);
  await expect(page.locator(".r-calc dd")).toHaveText([
    "50%",
    "80%",
    "50%",
    "15%",
    "$5,000.00",
  ]);
  const records = page.locator(".r-calc [role=status]");
  await expect(records.locator("b")).toHaveText(["10", "2", "2", "3"]);
  await page.emulateMedia({ media: "print" });
  await expect(records).toBeHidden();
  await expect(fields.first()).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await fields.nth(1).fill("21");
  await expect(records).toHaveCount(0);
  await expect(fields.nth(1)).toHaveAttribute("aria-invalid", "true");
  await page.getByRole("button", { name: "Clear numbers" }).click();
  await expect(fields.nth(0)).toHaveValue("");
  await expect(page.locator(".r-calc dd").last()).toHaveText("N/A");
  await page.locator(".report-menu button").click();
  await page.getByRole("link", { name: "Campaigns", exact: true }).click();
  await expect(page.locator("#campaign-1 h2")).toBeInViewport();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".report-menu")).toBeHidden();
  await expect(page.locator("#plan h2")).toBeVisible();
});
