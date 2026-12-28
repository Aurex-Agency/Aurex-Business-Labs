import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Shell, Schema } from "@/components/authority/shared";
import {
  Journey,
  Questions,
  SampleLink,
  Pricing,
  CallSplit,
} from "@/components/audit/sections";
import { AuditLink } from "@/components/audit/controls";
import { audit, checkupLabel, creditTerms } from "@/content/audit";
import { organization, pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  checkupLabel,
  "A $299 mystery shop for service businesses. Kalob tests calls and texts with written permission. Get seven grades, a fix list and a video in 5 to 7 days.",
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
            description: "A call and text mystery shop for service businesses.",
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
            <p className="au-label">Call and text mystery shop</p>
            <h1>
              Business <em>Checkup</em>
            </h1>
            <p>
              Open to <strong>any service business.</strong> I’m Kalob Adair.
              With written permission, I’ll call and text as a potential
              customer. I’ll show you exactly how long it took to hear back and
              how easy it was to take the next step.
            </p>
            <SampleLink />
            <p>{creditTerms}</p>
            <Link className="au-text" href={audit.path + "/intake"}>
              Already paid? Fill out the worksheet <ArrowRight size={16} />
            </Link>
          </div>
          <aside className="au-order">
            <span className="au-tab" />
            <h2>${audit.price}</h2>
            <strong>One time · Delivery in 5 to 7 days</strong>
            <ul>
              {[
                "Written call and text log, no recordings",
                "Seven grades for your customer experience",
                "Action plan in order of priority",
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
              Pay first through Whop. No sales call before purchase. No refunds
              once delivered. No subscription or exclusivity.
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
              <h3>02. I test the handoff</h3>
              <p>
                I follow the conversation from first ring through follow-up. I
                keep a written log and stop before an appointment or dispatch.
              </p>
            </div>
            <div>
              <h3>03. See what to fix</h3>
              <p>
                I send you the evidence and a video explaining my
                recommendations. You can put the plan to work yourself.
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
