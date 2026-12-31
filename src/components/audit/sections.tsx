import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileText, ShieldCheck } from "lucide-react";
import {
  audit,
  guarantee,
  notes,
  engine,
  creditTerms,
  serviceTerms,
  adTerms,
} from "@/content/audit";
import {
  clientRevenue,
  publishableProof,
  roofingProof as proof,
} from "@/lib/proof";
import { AuditLink, Watch } from "./controls";
export function Portrait() {
  return (
    <figure className="au-portrait">
      <Image
        src="/brand/kalob-adair.webp"
        alt="Kalob Adair, owner of Aurex Business Labs"
        fill
        sizes="(max-width: 760px) 100vw, 56vw"
        preload
      />
      <span className="au-tab" aria-hidden="true" />
      <figcaption>
        <Watch />
        <span>
          Kalob Adair<small>Owner, Aurex Business Labs</small>
        </span>
        <time dateTime="PT21S">0:21</time>
      </figcaption>
    </figure>
  );
}
export function HeroGuarantee({ short = false }: { short?: boolean }) {
  return (
    <Link href={guarantee.href} className="checkup-promise">
      <span>
        <ShieldCheck size={18} aria-hidden="true" />
        {guarantee.name}
      </span>
      <span>{short ? guarantee.button : guarantee.page}</span>
    </Link>
  );
}

export function SampleLink() {
  return (
    <Link className="au-text" href={audit.path + "/sample"}>
      <FileText size={18} /> View sample report
    </Link>
  );
}
export function Notes({ all = false }: { all?: boolean }) {
  return (
    <section className="au-wrap au-section">
      <p className="au-label">Field notes</p>
      <div className="au-line">
        {all ? (
          <h1>Field notes for service businesses</h1>
        ) : (
          <h2>Try it yourself.</h2>
        )}
        {all ? (
          <span>No sign-up required</span>
        ) : (
          <Link className="au-text" href="/resources">
            All field notes <ArrowRight size={17} />
          </Link>
        )}
      </div>
      <div className="au-list">
        {notes.slice(0, all ? 4 : 3).map((n) => (
          <Link key={n.slug} href={"/resources/" + n.slug}>
            <span>{n.category}</span>
            <h3>{n.title}</h3>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
    </section>
  );
}
export function Close() {
  return (
    <aside className="au-end">
      <div className="au-wrap au-line">
        <h2>
          See what your <em>customers see.</em>
        </h2>
        <AuditLink />
      </div>
    </aside>
  );
}
export function Questions() {
  const items = [
    [
      "Who is the Business Checkup for?",
      "The Business Checkup is open to any service business. I’ll ask about a job your customers actually call about, whether that’s a leaking roof, a broken AC unit or a first appointment. There’s no exclusivity on Checkups.",
    ],
    [
      "What happens after I pay?",
      "Fill out the short intake worksheet using your Whop email. Give me written permission and tell me which business numbers to call and text. I’ll log the exchange in writing. I never record calls, book a real appointment or request a dispatch.",
    ],
    [
      "When will I get my results?",
      "In 5 to 7 days I’ll email you one link to your full report and personal video. You’ll get a competitor comparison, written call and text log, seven grades, three campaign ideas and a prioritized plan.",
    ],
    ["What’s the refund policy?", guarantee.page],
    [
      "Do I need to hire you afterward?",
      "No. You can put the plan to work yourself. The complimentary 30-minute call is optional. I’ll spend 20 minutes on your results and the last 10 pitching my package.",
    ],
    [
      "What does the Growth Engine include?",
      engine.description +
        " I set up routine confirmations and service updates, then route questions to your team. " +
        adTerms,
    ],
    ["How does the setup credit work?", creditTerms + " " + serviceTerms],
  ];
  return (
    <section className="au-wrap au-section au-split">
      <h2>
        Before you <em>buy.</em>
      </h2>
      <div className="au-questions">
        {items.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <Link href="/contact" className="au-text">
          Ask me a question <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
export function CallSplit() {
  return (
    <section className="call-split">
      <div className="au-wrap au-section au-split">
        <div>
          <p className="au-label">After delivery · Optional call</p>
          <h2>
            Will I try to sell you something? <em>Yes.</em>
          </h2>
          <p>
            I’ll send you a personal video explaining your findings and next
            steps. If you want to talk it over, the 30-minute call is
            complimentary.
          </p>
        </div>
        <div>
          <h3>First 20 minutes</h3>
          <p>
            I’ll walk you through the full Checkup, grade by grade. Ask me what
            went wrong, what worked and how to fix it yourself.
          </p>
          <h3>Last 10 minutes</h3>
          <p>
            I’ll pitch you the {engine.name}, explain what I’d do and what it
            costs. You can say no and keep the plan.
          </p>
        </div>
      </div>
    </section>
  );
}
export function Proof({ full = false }: { full?: boolean }) {
  const showAll = !full && publishableProof(clientRevenue);
  const showRoof = publishableProof(proof);
  if (!showAll && !showRoof) return null;
  return (
    <div className="au">
      <section className="au-dark proof">
        <div className="au-wrap au-section proof-grid">
          {showAll && (
            <div>
              <p className="au-label">
                All clients · Since {clientRevenue.since}
              </p>
              <h2>
                {clientRevenue.label}
                <small>{clientRevenue.metric}</small>
              </h2>
              <p>{clientRevenue.disclaimer}</p>
              <Link className="au-text" href="/results/methodology">
                How I measure revenue <ArrowRight size={17} />
              </Link>
            </div>
          )}
          {showRoof && (
            <div>
              <p className="au-label">One roofing client · Anonymous</p>
              <h2>
                {proof.results[0].label}
                <small>in {proof.resultType}</small>
              </h2>
              <p>
                I tracked this revenue through the Local Visibility Engine. I
                built the roofer’s{" "}
                {new Intl.ListFormat("en-US").format(proof.workPerformed)}. I
                also ran paid ads for this client.
              </p>
              <p>{proof.giveaway}</p>
              <p>
                <strong>{proof.disclaimer}</strong>
              </p>
              {full ? (
                <p>{proof.methodologyNotes}</p>
              ) : (
                <Link
                  className="au-text"
                  href="/results/roofing-revenue-system"
                >
                  Read the roofing case study <ArrowRight size={17} />
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
export function Pricing() {
  return (
    <section className="au-wrap au-section au-split">
      <div>
        <p className="au-label">After the Checkup · Separate engagement</p>
        <h2>{engine.name}</h2>
        <p>
          Your customer already explained the problem on your website. Why
          should they have to tell the whole story again when your office calls?
        </p>
        <p>
          I connect landing pages and video sales letters to booking, service
          updates, customer and patient follow-up, and win-back campaigns.
          GoHighLevel keeps the details together and handles routine reminders
          so your team can spend more time helping people.
        </p>
        <Link className="au-text" href={engine.path}>
          Walk through a customer’s experience <ArrowRight size={17} />
        </Link>
      </div>
      <div className="au-order">
        <span className="au-tab" />
        <h3>What happens after the Checkup?</h3>
        <p>
          If you want help putting the findings to work, I’ll explain what I’d
          build and share pricing based on what your Checkup uncovers.
        </p>
        <p>{serviceTerms}</p>
        <p>
          <strong>{adTerms}</strong>
        </p>
        <p>
          I work with one full-time roofing client per metro. The Checkup is
          open to every service business.
        </p>
      </div>
    </section>
  );
}
export function Journey() {
  return (
    <section className="au-section au-wrap au-split journey">
      <div>
        <p className="au-label">Inside the Checkup</p>
        <h2>
          A fast reply can still <em>lose the job.</em>
        </h2>
        <p>
          Imagine a homeowner with water coming through the ceiling. Your
          automatic text arrives in two minutes. How long until someone actually
          helps?
        </p>
        <p>
          That’s one part of the audit. In the sample, see how I compare local
          competitors, turn reviews into three campaign ideas and test whether
          the office delivers on the ad.
        </p>
        <SampleLink />
      </div>
      <div className="au-sheet">
        <span className="au-tab" />
        <p className="au-label">Fictional roofing example</p>
        <h3>Tuesday morning</h3>
        <div className="au-questions">
          {[
            [
              "9:12 AM",
              "Missed call",
              "The voicemail names the business but doesn’t say when I’ll hear back.",
            ],
            [
              "9:14 AM",
              "I text about a leak",
              "I ask if someone can look at a leak over my kitchen.",
            ],
            [
              "9:16 AM",
              "Automatic reply",
              "“Thanks for reaching out.” I still don’t know when a person will answer.",
            ],
            [
              "11:42 AM",
              "A person replies",
              "The first human response takes 2 hours and 28 minutes from my text. I’d give one person ownership of missed calls and a backup if they’re busy.",
            ],
          ].map(([time, title, body], i) => (
            <details key={time} open={i === 3}>
              <summary>
                <time>{time}</time>
                {title}
              </summary>
              <p>{body}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
