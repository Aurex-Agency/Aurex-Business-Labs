import { Shell } from "@/components/authority/shared";
import { Proof, Close } from "@/components/audit/sections";
import { EventView } from "@/components/authority/interactions";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
export const metadata = pageMeta(
  "A roofing company’s Local Visibility Engine",
  "How the Local Visibility Engine, search content and paid ads fit into one roofing business. See what the owner tracked separately from the giveaway.",
  "/results/roofing-revenue-system",
);
export default function Page() {
  return (
    <Shell>
      <EventView event="case_study_view" />
      <div className="au">
        <section className="au-wrap au-section">
          <p className="au-label">Case study · Roofing</p>
          <h1>
            What one roofer <em>tracked.</em>
          </h1>
        </section>
        <Proof full />
        <section className="au-wrap au-section au-split">
          <h2>
            How I read <em>the numbers.</em>
          </h2>
          <div>
            <h3>Where the work started</h3>
            <p>
              The roofing website and search content gave homeowners a way to
              find the company. GoHighLevel gave the office a place to connect
              each inquiry to the job that followed. Paid ads were another way
              to bring homeowners in.
            </p>
            <p>
              I tracked the revenue through the Local Visibility Engine. I
              wouldn’t attribute the entire amount to paid ads. On today’s Aurex
              Local Growth Engine, running ads is an optional service.
            </p>
            <Link className="au-text" href="/local-growth-engine#pricing">
              View current scope and pricing →
            </Link>
            <h3>Keep the two results separate.</h3>
            <p>
              The three-day window applies only to the giveaway. A signup is an
              expression of interest. An inspection is a step toward a job.
              Neither tells you a roof sold. I wouldn’t use the revenue figure
              to calculate a return on that giveaway.
            </p>
            <h3>Try this with your next inquiry.</h3>
            <p>
              Write down where it came from, who replied, when an appointment
              happened and whether the customer paid. If bookings drop while
              inquiries hold steady, start by reading the replies.
            </p>
            <Link className="au-text" href="/results/methodology">
              How I measure results →
            </Link>
          </div>
        </section>
        <Close />
      </div>
    </Shell>
  );
}
