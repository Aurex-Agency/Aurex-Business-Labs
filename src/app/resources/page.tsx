import { Shell, Schema } from "@/components/authority/shared";
import { Notes, Close } from "@/components/audit/sections";
import { resources } from "@/content/resources";
import { pageMeta, organization } from "@/lib/seo";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export const metadata = pageMeta(
  "Aurex Field Notes for Service Businesses",
  "Practical checks for missed calls, lead response and local visibility from Kalob Adair, with tools for contractors.",
  "/resources",
);
export default function Page() {
  return (
    <Shell>
      <Schema data={organization} />
      <div className="au">
        <Notes all />
        <section className="au-wrap au-section">
          <p className="au-label">Downloads and tools</p>
          <h2>For contractors</h2>
          <div className="au-list">
            {resources.map((r) => (
              <Link key={r.slug} href={"/resources/" + r.slug}>
                <span>{r.format}</span>
                <h3>{r.title}</h3>
                <ArrowUpRight />
              </Link>
            ))}
          </div>
          <Link className="au-text" href="/insights">
            All contractor articles <ArrowUpRight size={16} />
          </Link>
        </section>
        <Close />
      </div>
    </Shell>
  );
}
