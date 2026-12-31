import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Shell, Schema } from "@/components/authority/shared";
import {
  HeroGuarantee,
  Journey,
  Questions,
  SampleLink,
  Pricing,
  CallSplit,
} from "@/components/audit/sections";
import { AuditLink } from "@/components/audit/controls";
import { audit, checkupLabel, creditLine } from "@/content/audit";
import { organization, pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  checkupLabel,
  "Kalob audits your marketing, brand and sales. Get a competitor comparison, seven grades, three campaign ideas and a personal video in 5 to 7 days.",
  audit.path,
);
export default function Page() {
  return (
    <Shell>
      <Schema
        data={[
          organization,
          {
            "@type": "Service",
            name: audit.name,
            description:
              "A marketing, branding and sales audit for service businesses, including a call and text mystery shop.",
            provider: { "@id": organization["@id"] },
            offers: {
              "@type": "Offer",
              price: audit.price,
              priceCurrency: "USD",
              url: audit.checkout,
            },
          },
        ]}
      />
      <div className="au">
        <section className="au-wrap au-section au-split">
          <div>
            <p className="au-label">Marketing, branding &amp; sales audit</p>
            <h1>
              Business <em>Checkup</em>
            </h1>
            <HeroGuarantee short />
            <p>
              Open to <strong>any service business.</strong> I’m Kalob Adair.
              I’ll compare your ads, content and reviews with local competitors
              and see what it takes to become a customer. With your written
              permission I’ll call and text your business. Share your sales
              numbers if you’d like me to look at close rates and job value,
              too.
            </p>
            <SampleLink />
            <p>{creditLine}</p>
            <Link className="au-text" href={audit.path + "/intake"}>
              Already paid? Fill out the worksheet <ArrowRight size={16} />
            </Link>
          </div>
          <aside id="order" className="au-order">
            <span className="au-tab" />
            <h2>${audit.price}</h2>
            <strong>One time · Delivery in 5 to 7 days</strong>
            <ul>
              {[
                "Marketing review and local competitor comparison",
                "Written call and text log, no recordings",
                "Seven grades for your customer experience",
                "Three campaign ideas and a prioritized plan",
                "Personal video with findings and next steps",
                "Optional complimentary 30-minute call",
              ].map((item) => (
                <li key={item}>
                  <Check size={18} />
                  {item}
                </li>
              ))}
            </ul>
            <AuditLink checkout />
            <small>
              Pay first through Whop. No sales call before purchase. No
              subscription or exclusivity.
            </small>
          </aside>
        </section>
        <section className="au-dark">
          <div className="au-wrap au-section au-steps">
            <div>
              <h3>01. Give permission</h3>
              <p>
                After payment, use the short worksheet to authorize test calls
                and texts. Tell me your hours and any restrictions.
              </p>
            </div>
            <div>
              <h3>02. I follow the customer</h3>
              <p>
                I follow your ad to its landing page, compare your promises with
                the response and stop before an appointment or dispatch.
              </p>
            </div>
            <div>
              <h3>03. See what to fix</h3>
              <p>
                I email you one link with your full report and a personal video.
                I’ll explain which campaign I’d run first and why. No call
                required.
              </p>
            </div>
          </div>
        </section>
        <Journey />
        <CallSplit />
        <Pricing />
        <Questions />
        <div className="au-end">
          <div className="au-wrap au-line">
            <h2>Ready for your Business Checkup?</h2>
            <AuditLink checkout />
          </div>
        </div>
      </div>
    </Shell>
  );
}
