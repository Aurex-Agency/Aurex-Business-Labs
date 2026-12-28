import { notes, notesDate } from "@/content/audit";
import { articles } from "@/content/articles";
import { site } from "@/lib/site-config";
const xml = (s: string) =>
  s.replace(
    /[<>&"']/g,
    (c) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
export function GET() {
  const items = [
    ...notes.map((n) => ({
      title: n.title,
      path: "/resources/" + n.slug,
      summary: n.intro,
      date: notesDate,
    })),
    ...articles.map((a) => ({
      title: a.title,
      path: "/insights/" + a.slug,
      summary: a.summary,
      date: a.publishedAt,
    })),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(site.brandName)} Insights</title><link>${site.url}/insights</link><description>${xml(site.shortDescription)}</description>${items.map((a) => `<item><title>${xml(a.title)}</title><link>${site.url}${a.path}</link><guid>${site.url}${a.path}</guid><description>${xml(a.summary)}</description><pubDate>${new Date(a.date).toUTCString()}</pubDate></item>`).join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
