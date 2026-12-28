import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PhoneCall, ClipboardCheck, Video } from "lucide-react";
import { Shell, Schema } from "@/components/authority/shared";
import {
  Journey,
  CallSplit,
  Proof,
  Pricing,
  Portrait,
  Notes,
  Questions,
  SampleLink,
  Close,
} from "@/components/audit/sections";
import { AuditLink } from "@/components/audit/controls";
import { audit } from "@/content/audit";
import { site } from "@/lib/site-config";
import { organization, pageMeta } from "@/lib/seo";
export const metadata = pageMeta(site.title, site.companyDescription, "/");
export default function Home() {
  return (
    <Shell>
      <Schema
        data={[
          organization,
          {
            "@type": "WebSite",
            "@id": site.url + "/#website",
            url: site.url,
            name: site.name,
            publisher: { "@id": organization["@id"] },
          },
        ]}
      />
      <div className="au">
        <section className="cover">
          <Portrait />
          <div className="au-wrap">
            <div className="au-copy">
              <p className="au-label">For service businesses</p>
              <h1>
                What happens
                <br />
                when I call
                <br />
                <em>
                  your business?
                  <svg viewBox="0 0 530 23" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M2 17Q177 -8 450 7L527 15 466 13 506 18Q214 6 9 23Z"
                    />
                  </svg>
                </em>
              </h1>
              <p className="au-intro">
                I’m <strong>Kalob Adair</strong>, owner of Aurex Business Labs.
                With your permission, I’ll call and text like a customer, show
                you where jobs slip away and tell you what I’d fix first.
              </p>
              <div className="au-actions">
                <AuditLink checkout />
                <SampleLink />
              </div>
              <small>
                One-time payment via Whop · No refunds once delivered
              </small>
            </div>
          </div>
        </section>
        <div className="benefits">
          <div className="au-wrap">
            <span>
              <PhoneCall />
              Real calls and texts
            </span>
            <span>
              <ClipboardCheck />
              Seven grades and a plan
            </span>
            <span>
              <Video />
              Video breakdown in 5 to 7 days
            </span>
          </div>
        </div>
        <Journey />
        <section className="au-wrap au-section au-story">
          <div className="au-speaking">
            <Image
              src="/brand/kalob-speaking.webp"
              fill
              alt="Kalob Adair speaking at a local event"
              sizes="(max-width:760px) 180vw, 80vw"
            />
          </div>
          <div>
            <p className="au-label">Meet the owner</p>
            <h2>
              If you call Aurex, <em>you get me.</em>
            </h2>
            <p>
              I want to know what it’s like to hire you. Can I figure out what
              you offer? If I reschedule, will I still get a reminder for the
              old appointment? If something goes wrong, who takes care of me?
            </p>
            <p>
              That’s why I built the {audit.name}. Roofing is where I can show
              you the numbers. If you run a plumbing company, a cleaning service
              or any business that takes inquiries, I’ll test the way your
              customers reach you, too.
            </p>
            <Link className="au-text" href="/about">
              More about me <ArrowRight size={17} />
            </Link>
          </div>
        </section>
        <Proof />
        <Pricing />
        <CallSplit />
        <Notes />
        <Questions />
        <Close />
      </div>
    </Shell>
  );
}
