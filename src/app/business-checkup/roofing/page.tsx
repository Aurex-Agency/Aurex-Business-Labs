import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Search,
  MessageSquareText,
  ChartNoAxesCombined,
} from "lucide-react";
import { Brand, Schema } from "@/components/authority/shared";
import { Checkout } from "@/components/audit/checkout";
import { audit, checkupLabel, dollars, engine } from "@/content/audit";
import { grades } from "@/content/checkup";
import {
  clientInterviews,
  publishableProof,
  roofGiveaway,
  roofingProof,
} from "@/lib/proof";
import { organization, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site-config";
import { Interview, Walkthrough } from "./players";
import s from "./roofing.module.css";

const path = audit.path + "/roofing";
const title = checkupLabel + " for Roofing Companies";
const description =
  "Kalob Adair reviews your roofing ads, brand, local competitors and sales process. Get a seven-grade report, three campaign ideas and a video in 5 to 7 days.";
const showVideo = publishableProof(roofingProof);
const interviews = clientInterviews.filter(publishableProof);
const walkthrough = "/videos/roofing/checkup-720p.mp4";
const credit = `Take the next step within ${engine.creditDays} days and your ${dollars(audit.price)} is credited 100%.`;
const poster = "/videos/roofing/checkup.webp";
const meta = pageMeta(title, description, path);
export const metadata = {
  ...meta,
  openGraph: { ...meta.openGraph, images: [poster] },
  twitter: { ...meta.twitter, images: [poster] },
};

const ownerSituations = [
  "You’re paying for Google or Facebook ads and can’t tell which ones lead to signed jobs.",
  "Your agency says things are going well. You’d like a second opinion.",
  "Your reviews are strong, but the roofer across town keeps getting the first call.",
  "You’re counting on referrals and storm season to keep your crews busy.",
  "You’re booking inspections and sending estimates. Too many homeowners go quiet after that.",
  "You’ve got room for more jobs and want to know where to put your next marketing dollar.",
];
const focus = [
  [
    Search,
    "Who gets the first call?",
    "I search for the work you want in your service area. I compare your ads, landing pages, reviews and social posts with the roofers a homeowner sees beside you.",
  ],
  [
    MessageSquareText,
    "What does your office sound like?",
    "With written permission, I call and text like a homeowner with a roof problem. I log what happens, how long it takes and whether the answers match your ads.",
  ],
  [
    ChartNoAxesCombined,
    "Where do estimates stall?",
    "Share your numbers if you’d like me to check close rates and average job value. We can look at what happens between an inquiry, an inspection and a signed job.",
  ],
] as const;
const questions = [
  [
    "Will you book an inspection or record my team?",
    "No. You authorize the numbers, hours and limits in writing. I keep a written call and text log, leave calls unrecorded and stop before anyone books an inspection or sends a crew.",
  ],
  [
    "Do I need to run ads or share sales figures?",
    "No. I can review your local visibility, website, content, reviews and customer experience without ad spend or private sales figures. I’ll flag anything I can’t verify.",
  ],
  [
    "Do I have to get on a sales call?",
    "No. You can buy the Checkup and receive your report and video by email without a sales call. Afterward, you can book a complimentary 30-minute review call if you want one. The first 20 minutes are for findings and questions. In the last 10, I’ll offer you my services if we’re a fit.",
  ],
  [
    "Can my team make the fixes?",
    "Yes. The report is yours to share with your office, sales team or current agency. You decide who does the work. Implementation and ad management are separate.",
  ],
  [
    "Can another roofer in town get a Checkup?",
    "Yes. Any roofing company can buy a Checkup. The one-roofer-per-metro limit applies only to ongoing Growth Engine clients.",
  ],
  [
    "How does the setup credit work?",
    `If you take the next step with the ${engine.name} within ${engine.creditDays} days, I’ll credit the full ${dollars(audit.price)} you paid for your Checkup toward setup.`,
  ],
  [
    "What’s the refund policy?",
    "There are no refunds once I’ve delivered your Checkup.",
  ],
];

function Purchase({ showTerms = false }: { showTerms?: boolean }) {
  return (
    <div className={s.buy}>
      <Checkout>
        <small className={s.credit}>{credit}</small>
        {showTerms && (
          <p>
            One payment <span>·</span> 5 to 7 days <span>·</span> No call needed
            to buy or get your report
          </p>
        )}
      </Checkout>
    </div>
  );
}

function Giveaway() {
  if (!publishableProof(roofGiveaway)) return null;
  return (
    <section
      id="campaign"
      className={s.campaign}
      aria-labelledby="campaign-title"
    >
      <div className={s.wrap}>
        <p className={s.label}>
          Campaign example · {roofGiveaway.clientDisplayName}
        </p>
        <h2 id="campaign-title">
          What did a free roof <em>actually cost?</em>
        </h2>
        <p>
          When we ran this giveaway on Facebook, the ad bill was only part of
          the cost. The total also includes the materials and labor to put a new
          roof on the winner’s home.
        </p>
        <dl>
          <div>
            <dt>Facebook ad spend</dt>
            <dd>{dollars(roofGiveaway.adSpend)}</dd>
          </div>
          <div>
            <dt>Total cost including ads and roof</dt>
            <dd>About {dollars(roofGiveaway.estimatedTotalCost)}</dd>
          </div>
        </dl>
        {publishableProof(roofingProof) && (
          <aside className={s.tracked} aria-label="Roofing system results">
            <div>
              <p className={s.label}>Tracked revenue</p>
              <strong>{roofingProof.results[0].label}</strong>
            </div>
            <p>
              We tracked this revenue across the website, CRM and sales process
              we built for one roofing company. It covers the full system and
              can’t be attributed to the giveaway alone. It’s gross revenue
              before job costs and overhead. The amount collected may differ.
            </p>
          </aside>
        )}
        <p className={s.context}>
          <strong>This was an unusual result for one client.</strong> It isn’t
          typical or a result you should expect from the {checkupLabel}. Your
          Checkup includes three campaign ideas tailored to your business.
          Running a campaign is separate.
        </p>
      </div>
    </section>
  );
}

export default function RoofingPage() {
  return (
    <div className={s.page}>
      <Schema
        data={[
          organization,
          {
            "@type": "Service",
            name: title,
            description,
            url: site.url + path,
            provider: { "@id": organization["@id"] },
            audience: {
              "@type": "BusinessAudience",
              name: "Roofing companies",
            },
            offers: {
              "@type": "Offer",
              price: audit.price,
              priceCurrency: "USD",
              url: audit.checkout,
            },
          },
          ...(showVideo
            ? [
                {
                  "@type": "VideoObject",
                  name: "Why do homeowners choose the other roofer?",
                  description,
                  thumbnailUrl: site.url + poster,
                  contentUrl: site.url + walkthrough,
                  duration: "PT3M53S",
                  uploadDate: "2026-12-29",
                  publisher: { "@id": organization["@id"] },
                },
              ]
            : []),
        ]}
      />
      <header className={s.header}>
        <div className={s.wrap}>
          <div className={s.logo}>
            <Brand light />
            <Image
              src="/brand/bookmark.svg"
              alt=""
              width={21}
              height={76}
              unoptimized
            />
          </div>
          <nav aria-label="Checkup sections">
            <a href="#fit">Who it’s for</a>
            <a href="#inside">What’s included</a>
            {interviews.length > 0 && <a href="#stories">Client stories</a>}
            <a href="#questions">FAQs</a>
          </nav>
          <a className={s.topButton} href="#order">
            Get my {dollars(audit.price)} Checkup <ArrowRight size={17} />
          </a>
        </div>
      </header>
      <main id="main">
        <section className={s.hero}>
          <div className={s.drawing} aria-hidden="true" />
          <div className={s.wrap}>
            <p className={s.label}>Attention roofing company owners</p>
            <p className={s.qualifier}>
              Running ads? Counting on referrals? Ready to grow but unsure where
              to start?
            </p>
            <h1>
              Why do homeowners choose
              <br /> <em>the other roofer?</em>
            </h1>
            <p className={s.intro}>
              Before you spend more on marketing, I’ll show you how your roofing
              company stacks up against local competitors, where you could be
              losing jobs and what I’d fix first.
            </p>
            {showVideo && <Walkthrough src={walkthrough} />}
            <div id="order" className={s.order}>
              <Purchase showTerms />
            </div>
          </div>
        </section>
        <section id="fit" className={s.fit} aria-labelledby="fit-title">
          <div className={s.wrap}>
            <div>
              <p className={s.label}>Is this for me?</p>
              <h2 id="fit-title">
                I built this Checkup for <em>roofing owners</em> like you.
              </h2>
            </div>
            <ul>
              {ownerSituations.map((situation) => (
                <li key={situation}>
                  <Check size={21} strokeWidth={2.3} aria-hidden="true" />
                  {situation}
                </li>
              ))}
            </ul>
            <p className={s.fitClose}>
              If any of that sounds familiar, here’s what I’ll check for you.
            </p>
          </div>
        </section>
        <section id="inside" className={s.paper}>
          <div className={s.wrap}>
            <p className={s.label}>Inside the Business Checkup</p>
            <h2>
              Your business <em>through a homeowner’s eyes.</em>
            </h2>
            <div className={s.focus}>
              {focus.map(([Icon, question, body]) => (
                <article key={question}>
                  <Icon size={31} strokeWidth={1.6} aria-hidden="true" />
                  <h3>{question}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
            <div className={s.report}>
              <div>
                <p className={s.label}>Sample report</p>
                <h2>
                  Two minutes for a text. <em>Over two hours for a person.</em>
                </h2>
                <p>
                  In this fictional example, a homeowner texts about a leak at
                  9:14 a.m. An automatic reply arrives at 9:16. A person replies
                  at 11:42. The homeowner still doesn’t know when someone can
                  come out.
                </p>
                <p>
                  <strong>My first fix</strong> would be to put one person in
                  charge of the inbox each shift and give the homeowner a
                  specific callback window.
                </p>
                <Link href={audit.path + "/sample"}>
                  Explore the full sample report <ArrowUpRight size={19} />
                </Link>
              </div>
              <article className={s.score}>
                <Image
                  src="/brand/bookmark.svg"
                  width={24}
                  height={86}
                  alt=""
                  unoptimized
                />
                <small>Fictional scorecard</small>
                <h3>Cedar Bend Roofing</h3>
                <dl>
                  {grades.map(({ title: item, grade }) => (
                    <div key={item}>
                      <dt>{item}</dt>
                      <dd>{grade}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </div>
          </div>
        </section>
        <Giveaway />
        {interviews.length > 0 && (
          <section id="stories" className={s.stories}>
            <div className={s.wrap}>
              <p className={s.label}>Client stories</p>
              <h2>
                What it’s like to <em>work with me.</em>
              </h2>
              <p>
                These clients worked with me on ongoing projects. Here’s how
                they describe the experience.
              </p>
              <div className={s.videos}>
                {interviews.map(({ company, clip, duration, quote }) => (
                  <figure key={clip}>
                    <Interview
                      company={company}
                      clip={clip}
                      duration={duration}
                    />
                    <figcaption>
                      <h3>{company}</h3>
                      <blockquote>“{quote}”</blockquote>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}
        <section className={s.note} aria-labelledby="note-title">
          <div className={s.wrap}>
            <div className={s.portrait}>
              <Image
                src={site.founderPhoto}
                alt="Kalob Adair"
                fill
                sizes="(max-width: 760px) 89vw, (max-width: 1300px) 34vw, 430px"
              />
              <Image
                src="/brand/bookmark.svg"
                alt=""
                width={28}
                height={101}
                unoptimized
              />
            </div>
            <div>
              <p className={s.label}>A note from Kalob</p>
              <h2 id="note-title">
                Let me save you <em>{dollars(audit.price)}</em> if this isn’t
                for you.
              </h2>
              <p>
                If you want a list of leads or a promise of ten new roofs next
                month, save your money.
              </p>
              <p>
                If you’re ready for an honest look at what other roofers do
                better and willing to make a few changes, I’ll show you where
                I’d start. You can take my report straight to your team or your
                current agency.
              </p>
              <p>
                <strong>
                  And if you’re already doing something really well, I’ll tell
                  you that, too.
                </strong>
              </p>
              <p className={s.signature}>
                {site.founderName}
                <small>Owner, {site.brandName}</small>
              </p>
            </div>
          </div>
        </section>
        <section className={s.process}>
          <div className={s.wrap}>
            <div>
              <p className={s.label}>After checkout</p>
              <h2>
                One private link. <em>Optional review call.</em>
              </h2>
              <p>
                I’ll email you a short intake form after payment. Tell me where
                you work, which jobs you want and what I have permission to
                test.
              </p>
              <p>
                In 5 to 7 days, I’ll email you a private link to your full
                report and video. No sales call is required to buy or receive
                either.
              </p>
              <p>
                Want to talk it through afterward? The 30-minute review call is
                optional. We’ll spend 20 minutes on my findings and your
                questions. In the last 10 minutes, I’ll offer my services if
                we’re a fit.
              </p>
            </div>
            <ul>
              {[
                "A local competitor comparison across ads, search, reviews and content",
                "A written call and text log with seven customer experience grades",
                "Three fixes in priority order for your team",
                "Three campaign ideas and the one I’d run first",
                "A personal video explaining my findings and next steps",
              ].map((l) => (
                <li key={l}>
                  <Check size={21} aria-hidden="true" />
                  {l}
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section id="questions" className={s.faq}>
          <div className={s.wrap}>
            <div>
              <p className={s.label}>FAQs</p>
              <h2>
                Before you <em>buy.</em>
              </h2>
            </div>
            <div>
              {questions.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q}
                    <ChevronDown size={20} />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className={s.end}>
          <div className={s.wrap}>
            <h2>
              Before you spend more on marketing,{" "}
              <em>find out what to fix first.</em>
            </h2>
            <p>
              {dollars(audit.price)} once through Whop. No subscription. No
              refunds once delivered.
            </p>
            <Purchase />
          </div>
        </section>
      </main>
      <footer className={s.footer}>
        <div className={s.wrap}>
          <Brand light />
          <Link href={audit.path + "/intake"}>Already paid? Start intake</Link>
          <Link href="/contact">Contact Kalob</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/results-disclaimer">Results disclaimer</Link>
        </div>
      </footer>
    </div>
  );
}
