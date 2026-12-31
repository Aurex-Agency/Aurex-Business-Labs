import { expect, test } from "@playwright/test";
import { audit, guarantee } from "../src/content/audit";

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
