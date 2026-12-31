import { expect, test } from "@playwright/test";
import { audit, guarantee } from "../src/content/audit";
import { blockGoogleTracking } from "./analytics-helpers";

test("the Worth-It Guarantee covers every Checkup checkout and refund FAQ", async ({
  request,
}) => {
  for (const [path, buttons] of [
    ["/", 1],
    ["/about", 0],
    [audit.path, 2],
    [audit.path + "/roofing", 2],
    ["/llms.txt", 0],
    ["/terms", 0],
  ] as const) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    const body = (await response.text())
      .replace(
        /<script(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi,
        "",
      )
      .replaceAll("&#x27;", "'");
    expect(body, path).not.toMatch(
      /no refunds|non-refundable|all sales are final/i,
    );
    if (path === "/terms") {
      expect(body).toContain('id="worth-it-guarantee"');
      expect(body).toContain(guarantee.terms);
      continue;
    }
    expect(body, path).toContain(guarantee.name);
    expect(body, path).toContain(guarantee.page);
    expect(body, path).toContain(guarantee.href);
    if (path === audit.path || path === "/about") {
      const hero = body.split("</h1>")[1].split("</section>")[0];
      expect(hero).toContain(guarantee.name);
      expect(hero).toContain(
        path === audit.path ? guarantee.button : guarantee.page,
      );
    }
    const checkouts = body.split('class="buyer-checkout"').slice(1);
    expect(checkouts, path).toHaveLength(buttons);
    for (const checkout of checkouts) {
      const offer = checkout.split('class="buyer-opt"')[0];
      expect(offer).toContain('href="' + audit.checkout + '"');
      expect(offer).toContain('href="' + guarantee.href + '"');
      expect(offer).toContain(guarantee.button);
    }
  }
});

test("the full Checkup credit is public without service rates in HTML, schema or search summaries", async ({
  request,
}) => {
  for (const path of [
    "/",
    "/about",
    audit.path,
    audit.path + "/roofing",
    "/local-growth-engine",
    "/terms",
    "/llms.txt",
  ]) {
    const response = await request.get(path);
    expect(response.ok(), path).toBe(true);
    const body = (await response.text())
      .replaceAll("&#x27;", "'")
      .replaceAll("<!-- -->", "");
    expect(body, path).toContain(
      "If you take the next step within 30 days, we'll credit 100% of your $299 Business Checkup payment toward setup.",
    );
    expect(body, path).not.toMatch(
      /\$(?:300|500|1,?000|1,?500|1,?750|2,?000|2,?200|2,?500|3,?500|5,?000|7,?500)\b|standardized paid ads|\$300K\+/i,
    );
    expect(body, path).not.toMatch(
      /"(?:setup|credit|intro|monthlyLow|monthlyHigh|adManagement)"\s*:\s*\d+/,
    );
    if (path !== audit.path + "/roofing") {
      expect(body, path).toContain("90-day minimum");
      expect(body, path).toContain(
        "Paid ad management is optional and outside the core retainer.",
      );
    }
    if (path === "/terms") expect(body).toContain("$100");
  }
});

test("mobile visitors see the guarantee before the credit or below the About contact link", async ({
  page,
}) => {
  await blockGoogleTracking(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [audit.path, "/about"]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const promise = page.locator(".checkup-promise");
    await expect(promise).toHaveAttribute("href", guarantee.href);
    await expect(promise).toBeInViewport({ ratio: 1 });
    const bounds = await promise.boundingBox();
    if (path === audit.path) {
      const credit = await page
        .getByText(
          "Take the next step within 30 days and your $299 is credited 100%.",
          { exact: true },
        )
        .boundingBox();
      expect(bounds!.y + bounds!.height).toBeLessThan(credit!.y);
    } else {
      const contact = await page
        .getByRole("link", { name: /Get in touch with me/ })
        .boundingBox();
      expect(bounds!.y).toBeGreaterThan(contact!.y + contact!.height);
    }
  }
});
