import Link from "next/link";
import { audit, notes, engine, notesDate } from "@/content/audit";
import { Shell, Schema } from "@/components/authority/shared";
import { Close } from "./sections";
import { organization } from "@/lib/seo";
export function Note({ note: n }: { note: (typeof notes)[number] }) {
  return (
    <Shell>
      <Schema
        data={[
          organization,
          {
            "@type": "Article",
            headline: n.title,
            description: n.intro,
            dateModified: notesDate,
            author: organization.founder,
            publisher: organization,
            isAccessibleForFree: true,
          },
        ]}
      />
      <div className="au">
        <article className="au-wrap au-section au-report">
          <span className="au-tab" />
          <Link className="au-label" href="/resources">
            Field notes / {n.category}
          </Link>
          <h1>{n.title}</h1>
          <Link className="au-text" href="/about">
            By Kalob Adair
          </Link>
          <small>
            {" "}
            · Updated{" "}
            <time dateTime={notesDate}>
              {new Date(notesDate).toLocaleDateString("en-US", {
                timeZone: "UTC",
                dateStyle: "long",
              })}
            </time>
          </small>
          <p>{n.intro}</p>
          <ol>
            {n.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <aside>
            <h2>Try this first</h2>
            <p>{n.fix}</p>
          </aside>
          <Link className="au-text" href={n.path}>
            Explore {n.path === engine.path ? engine.name : audit.name} →
          </Link>
        </article>
        <Close />
      </div>
    </Shell>
  );
}
