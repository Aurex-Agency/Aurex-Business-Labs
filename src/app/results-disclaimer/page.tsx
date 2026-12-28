import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { Shell, PageHero } from "@/components/authority/shared";
export const metadata = pageMeta(
  "Results Disclaimer",
  "The work, the evidence, and the limits of what a result can tell you.",
  "/results-disclaimer",
);
export default function Page() {
  return (
    <Shell>
      <PageHero
        eyebrow="Legal"
        path="/results-disclaimer"
        title="Results disclaimer"
        description="The work, the evidence, and the limits of what a result can tell you."
      />
      <article className="l-section is-paper l-sheet">
        <div className="l-wrap">
          <div className="l-prose">
            <section>
              <h2>About the sample Business Checkup</h2>
              <p>
                The sample report uses a fictional company and invented
                conversations to demonstrate the format. The anonymous roofing
                case study describes one client’s unusual results. Those results
                aren’t typical or part of the $299 Business Checkup.
              </p>
            </section>
            <section>
              <h2>Portfolio and results</h2>
              <p>
                Portfolio imagery shows selected design work. A design
                presentation does not establish a revenue or performance result.
                Financial claims and client testimonials require supporting
                evidence and publication permission.
              </p>
            </section>
            <section>
              <h2>No guaranteed outcomes</h2>
              <p>
                Results vary. Past performance does not guarantee future
                results. Business outcomes depend on demand, pricing, margins,
                capacity, execution, budget, timing and other factors. The
                website does not promise leads, appointments, sales, revenue,
                profit or ROI.
              </p>
            </section>
            <section>
              <h2>Measurement matters</h2>
              <p>
                Leads are not revenue. Appointments are not sold jobs. Tracked
                revenue is tied to records in an agreed tracking system and does
                not necessarily prove sole causation. Collected revenue is money
                received. Estimated gross profit uses a documented margin
                assumption and is not net profit.
              </p>
            </section>
            <section>
              <h2>Educational examples</h2>
              <p>
                Hypothetical examples are labeled and illustrate a method. They
                are not client results, typical outcomes or earnings
                projections. Evaluate decisions against your own documented
                business economics.
              </p>
            </section>
            <p>
              <Link className="l-inline" href="/contact">
                Contact Aurex Business Labs
              </Link>
            </p>
          </div>
        </div>
      </article>
    </Shell>
  );
}
