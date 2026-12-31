import { Shell, Schema } from "@/components/authority/shared";
import Image from "next/image";
import { Close, Questions } from "@/components/audit/sections";
import { organization, pageMeta } from "@/lib/seo";
import { guarantee } from "@/content/audit";
import { site } from "@/lib/site-config";
import Link from "next/link";
export const metadata = pageMeta(
  "Meet Kalob Adair, Owner of Aurex Business Labs",
  "Meet the North Mississippi owner who handles every client conversation and performs your $299 Business Checkup.",
  "/about",
);
export default function Page() {
  return (
    <Shell>
      <Schema
        data={[
          organization,
          {
            "@type": "ProfilePage",
            url: site.url + "/about",
            mainEntity: organization.founder,
          },
        ]}
      />
      <div className="au">
        <section className="au-hero au-wrap">
          <div className="au-copy">
            <p className="au-label">Aurex Business Labs / North Mississippi</p>
            <h1>
              Hey, I’m <br />
              <em>Kalob Adair.</em>
            </h1>
            <p className="au-intro">
              I own Aurex Business Labs. I’m the person who tests your
              follow-up, records your walkthrough and answers your questions.
            </p>
            <div className="au-actions">
              <Link href="/contact" className="au-text">
                Get in touch with me →
              </Link>
              <Link href={guarantee.href} className="au-text">
                {guarantee.name}
              </Link>
            </div>
          </div>
          <figure className="au-portrait au-golf">
            <Image
              src="/brand/kalob-golf.webp"
              fill
              preload
              sizes="(max-width:760px) 90vw, 43vw"
              alt="Kalob on the golf course"
            />
            <span className="au-tab" aria-hidden="true" />
          </figure>
        </section>
        <section className="au-section au-wrap au-split">
          <h2>
            How I got <em>here.</em>
          </h2>
          <div>
            <p>
              I tried a lot of different jobs before I found my footing.
              Starting my own business gave me a sense of purpose. It also put
              me on the same side of the table as the people I work with.
            </p>
            <p>
              As an owner, it’s easy to look at a quiet calendar and wonder if
              you should spend more on ads. I’d like to know what happened to
              the last five people who reached out first.
            </p>
            <p>
              That’s why I call and text with your written permission, then wait
              for a reply. Sometimes the next move is as simple as putting one
              person in charge of missed calls. If that’s what I find, that’s
              what I’ll tell you.
            </p>
          </div>
        </section>
        <Questions />
        <Close />
      </div>
    </Shell>
  );
}
