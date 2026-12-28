import { publishableProof } from "@/lib/proof";
import { Proof } from "@/components/audit/sections";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Article } from "@/content/articles";
import { site } from "@/lib/site-config";
import { breadcrumbs } from "@/lib/seo";
import { VideoTestimonial } from "./interactions";
import { Header, Footer } from "@/components/audit/frame";
export { Brand, Header, Footer } from "@/components/audit/frame";
import { Close } from "@/components/audit/sections";
import { HeroScene, type HeroSceneKind } from "./hero-scenes";
export function Schema({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": Array.isArray(data) ? data : [data],
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="l-site">
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
export function Breadcrumbs({
  items,
}: {
  items: { name: string; path: string }[];
}) {
  return (
    <>
      <nav className="l-breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        {items.map((item, i) => (
          <span key={item.path}>
            <span aria-hidden="true">/</span>
            {i === items.length - 1 ? (
              <span aria-current="page">{item.name}</span>
            ) : (
              <Link href={item.path}>{item.name}</Link>
            )}
          </span>
        ))}
      </nav>
      <Schema data={breadcrumbs(items)} />
    </>
  );
}
export function PageHero({
  eyebrow,
  title,
  description,
  path,
  crumbs,
  aside,
  scene,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  path: string;
  crumbs?: { name: string; path: string }[];
  aside?: React.ReactNode;
  scene?: HeroSceneKind;
  children?: React.ReactNode;
}) {
  const copy = (
    <div>
      <p className="l-eyebrow">
        <span className="l-dot" aria-hidden="true" />
        {eyebrow}
      </p>
      <h1>{title}</h1>
      <p className="l-lead">{description}</p>
      {children && <div className="l-hero-extra">{children}</div>}
    </div>
  );
  return (
    <section className={`l-page-hero${scene ? " has-scene" : ""}`}>
      {scene && <HeroScene kind={scene} />}
      <div className="l-wrap">
        <Breadcrumbs items={crumbs ?? [{ name: eyebrow, path }]} />
        {aside ? (
          <div className="l-page-hero-split">
            {copy}
            <div className="l-hero-extra">{aside}</div>
          </div>
        ) : (
          copy
        )}
      </div>
    </section>
  );
}
export function Section({
  eyebrow,
  title,
  children,
  light = false,
  id,
}: {
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  light?: boolean;
  id?: string;
}) {
  return (
    <section id={id} className={`l-section${light ? " is-paper l-sheet" : ""}`}>
      <div className="l-wrap" data-reveal>
        {eyebrow && <p className="l-eyebrow">{eyebrow}</p>}
        {title && <h2>{title}</h2>}
        {children}
      </div>
    </section>
  );
}
export function List({
  items,
  columns = false,
}: {
  items: readonly string[];
  columns?: boolean;
}) {
  return (
    <ul className={`l-checklist${columns ? " is-columns" : ""}`}>
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}
export function ResultsDisclaimer() {
  return (
    <p className="l-disclaimer">
      Past performance does not guarantee future results.{" "}
      <Link className="l-inline" href="/results-disclaimer">
        Read the results disclaimer
      </Link>
      .
    </p>
  );
}
export function FAQ({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  return (
    <>
      <div className="l-faq">
        {items.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <span aria-hidden="true">+</span>
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <Schema
        data={{
          "@type": "FAQPage",
          mainEntity: items.map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
    </>
  );
}
export function FinalCTA() {
  return (
    <div className="au">
      <Close />
    </div>
  );
}
export function AuthorBlock({
  publishedAt,
  updatedAt,
}: {
  publishedAt: string;
  updatedAt: string;
}) {
  return (
    <div className="l-byline">
      <Link href="/about">By {site.brandName}</Link>
      <span>
        Published <time dateTime={publishedAt}>{publishedAt}</time>
      </span>
      <span>
        Updated <time dateTime={updatedAt}>{updatedAt}</time>
      </span>
    </div>
  );
}
export function ArticleCard({
  article,
  index,
}: {
  article: Article;
  index: number;
}) {
  return (
    <article className="l-card">
      <p className="l-eyebrow">
        0{index + 1} / {article.category}
      </p>
      <h3>
        <Link href={`/insights/${article.slug}`}>{article.title}</Link>
      </h3>
      <p>{article.summary}</p>
      <p className="l-small">
        {article.publishedAt} · {site.brandName}
      </p>
      <Link className="l-text-link" href={`/insights/${article.slug}`}>
        Read the guide <ArrowUpRight size={16} />
      </Link>
    </article>
  );
}

export function ProofCard() {
  return <Proof />;
}
export function ProofMedia() {
  return (
    <>
      {site.proofRecords.filter(publishableProof).flatMap((p) =>
        p.screenshots.slice(0, 2).map((s) => (
          <figure className="l-card l-figure" key={s.src}>
            <Image src={s.src} alt={s.alt} width={1200} height={750} />
            <figcaption>{s.caption}</figcaption>
          </figure>
        )),
      )}
      {site.proofRecords
        .filter((p) => publishableProof(p) && p.testimonialUrl && p.video)
        .slice(0, 3)
        .map((p) => (
          <VideoTestimonial
            key={p.id}
            url={p.testimonialUrl!}
            title={p.video!.title}
            summary={p.video!.summary}
            poster={p.video!.thumbnail}
            transcript={p.video!.transcript}
          />
        ))}
    </>
  );
}
