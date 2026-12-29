import Image from "next/image";
import {
  ArrowDownRight,
  ArrowUp,
  CalendarCheck,
  Camera,
  Megaphone,
} from "lucide-react";
import { Shell } from "@/components/authority/shared";
import { AuditLink, PrintButton } from "@/components/audit/controls";
import {
  ReportMenu,
  SampleVideo,
  SalesWorksheet,
} from "@/components/audit/report-tools";
import {
  actions,
  campaigns,
  chapters,
  comparison,
  grades,
  log,
  scripts,
} from "@/content/checkup";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "Sample Business Checkup | Cedar Bend Roofing",
  "Explore a fictional roofing audit with local competitors, ad and brand analysis, a sales worksheet, seven customer experience grades, three campaigns and a 30-day plan.",
  "/business-checkup/sample",
);

function Sheet({
  chapter,
  title,
  part,
  children,
}: {
  chapter: number;
  title: string;
  part?: string;
  children: React.ReactNode;
}) {
  const [id, label] = chapters[chapter - 1];
  return (
    <section className="r-sheet" id={part || id} tabIndex={-1}>
      <div className="r-label">
        <span>0{chapter}</span>
        {label}
        <small>Aurex Business Labs · Fictional sample</small>
      </div>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Summary() {
  return (
    <Sheet chapter={1} title="What I’d fix first">
      <p className="r-lead">
        Cedar Bend explains repairs well on the roof. A homeowner comparing
        companies online has to dig through reviews to find that out.
      </p>
      <div className="r-priorities">
        <a href="#brand">
          <Camera />
          <div>
            <strong>Show the decision behind the work</strong>Turn a repair and
            a replacement into one side-by-side explanation. Put it where people
            ask for an inspection.
          </div>
          <ArrowDownRight />
        </a>
        <a href="#log">
          <CalendarCheck />
          <div>
            <strong>Give the callback to one person today</strong>The office
            promised an update by 3 PM. The homeowner had to restart the
            conversation the next morning.
          </div>
          <ArrowDownRight />
        </a>
        <a href="#campaigns">
          <Megaphone />
          <div>
            <strong>Test the story before buying traffic</strong>Start with “Two
            houses. Same stain.” Measure completed inspections and signed work
            before increasing spend.
          </div>
          <ArrowDownRight />
        </a>
      </div>
      <div className="r-note">
        <strong>What this example covers</strong> Cedar Bend wants more local
        leak inspections and a fair chance at replacement work when the evidence
        supports it. I followed the path from a kitchen stain to a choice of
        inspection times. The companies, comparisons and conversation are
        fictional. No client results are shown.
      </div>
    </Sheet>
  );
}

function Market() {
  return (
    <Sheet chapter={2} title="Who earns the first call?">
      <p className="r-lead">
        A homeowner searches “roof leak repair near me” and opens three sites on
        a phone. Only one explains how the crew decides between repair and
        replacement.
      </p>
      <table className="r-compare">
        <caption>Illustrative comparison of three fictional roofers</caption>
        <thead>
          <tr>
            {["Homeowner sees", "Cedar Bend", "Roofer A", "Roofer B"].map(
              (t) => (
                <th scope="col" key={t}>
                  {t}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {comparison.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {cells.map((value, i) => (
                <td key={value}>
                  <b>{["Cedar Bend", "Roofer A", "Roofer B"][i]}</b>
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Where Cedar Bend has an edge</h3>
      <p>
        Roofer A explains the decision in its own video. Cedar Bend has
        homeowners describing that judgment in their reviews. Put a link to
        those reviews beside a repair example so the homeowner can check the
        story independently. Roofer B still makes it easier to plan a visit.
      </p>
      <h3>What I’d change on the phone screen</h3>
      <p>
        Move “Leak repair” out of the footer. Link the search listing to the
        service page where appropriate. Put the towns served, a sample photo
        report and a staffed callback window above the job gallery. Check that a
        tap on the number reaches the same team as the form.
      </p>
      <h3>How I’d check local visibility</h3>
      <p>
        Search the service plus town, the symptom (“water spot after rain”) and
        the business name. Check the map listing, the first relevant page and
        the phone link. Compare coverage, hours and services across all three.
        Save the query, location, device and date.
      </p>
      <div className="r-note">
        <strong>Retest</strong> Repeat from the center and edge of the service
        area. A single search can show a confusing result. It cannot establish a
        market-wide ranking or a competitor’s sales.
      </div>
    </Sheet>
  );
}

function BrandReview() {
  return (
    <Sheet chapter={3} title="What customers remember">
      <p className="r-lead">
        The reviews describe a crew willing to explain why a smaller repair
        makes sense. The social feed shows completed roofs. The missing piece is
        the conversation between those two moments.
      </p>
      <div className="r-pair">
        <div>
          <h3>Last ten Google reviews</h3>
          <p>
            In this fictional set, reviews 1, 4, 6 and 9 mention learning why a
            repair was enough. Reviews 2, 5, 7 and 10 focus on cleanup. Reviews
            3 and 8 describe waiting for a scheduling update.
          </p>
        </div>
        <div>
          <h3>Last ten Facebook posts</h3>
          <p>
            All ten lead with a finished roof. Posts 2 and 7 include a second
            shot of the cleaned yard. None show how the crew weighed repair
            against replacement or what happens when weather delays a visit.
          </p>
        </div>
      </div>
      <p>
        <strong>Keep the final shot.</strong> Move it to the end. Open with the
        question the owner asked, show the detail the estimator circled, then
        explain the choice. Cover the logo and ask someone what this roofer does
        differently. If the answer is “nice roofs,” try again.
      </p>
      <h3>The brand promise I’d test</h3>
      <blockquote>
        We’ll show you what we found on your roof and walk you through your
        options before you decide.
      </blockquote>
      <p>
        Use this only once the office and estimator agree on what gets
        photographed, how it is shared and when. Repeat it in the profile
        description, inspection page and first reply.
      </p>
      <h3>Next three posts</h3>
      <ol className="r-lines">
        <li>
          <strong>Monday · Explain a choice.</strong> Pair two cleared
          inspection photos. Caption each with the finding and the option the
          estimator recommended.
        </li>
        <li>
          <strong>Wednesday · Show the visit.</strong> Have the estimator point
          to one annotation on a sample report. End by showing how to request a
          visit.
        </li>
        <li>
          <strong>Friday · Address a concern.</strong> Film the dispatcher
          explaining what happens when rain moves an appointment and who gives
          the update.
        </li>
      </ol>
      <div className="r-note">
        <strong>Reputation check</strong> Ask every completed customer for
        honest feedback using the same request. Reply to scheduling concerns
        with a specific next step and move personal details offline. Recheck the
        next ten reviews for the same themes.
      </div>
    </Sheet>
  );
}

function Advertising() {
  return (
    <Sheet chapter={4} title="Follow the click">
      <p className="r-lead">
        The leak ad promises photos. The homepage never shows what I’ll get, and
        the office can’t tell me when I’ll get it. Agree on that answer before
        spending more.
      </p>
      <div className="r-pair">
        <div>
          <h3>Current path</h3>
          <p>
            <strong>Ad</strong> · “Roof leak? See what we find with a photo
            report.” The picture shows a finished roof.
          </p>
          <p>
            <strong>Page</strong> · General roofing services, gallery and a form
            asking for project details.
          </p>
          <p>
            <strong>After submission</strong> · A thank-you with no next step.
            The homeowner still needs to know whether the crew takes small
            repairs.
          </p>
        </div>
        <div>
          <h3>Proposed path</h3>
          <p>
            <strong>Ad</strong> · “A stain after the rain? See how we check a
            leak.” Show the inspection in progress.
          </p>
          <p>
            <strong>Page</strong> · Lead with coverage, what an inspection
            includes and a sample annotated photo.
          </p>
          <p>
            <strong>After submission</strong> · Name the office, identify the
            next contact method and give a realistic reply window.
          </p>
        </div>
      </div>
      <h3>Copy I’d put above the form</h3>
      <blockquote>
        Unsure whether you need a repair? Tell us where you saw the water and
        when it started. We’ll confirm coverage and offer inspection times.
      </blockquote>
      <p>
        Use “Request inspection times” for the button. Ask for a name, contact
        number, neighborhood and leak description. Make clear that the request
        still needs confirmation.
      </p>
      <h3>How to tell if it helped</h3>
      <p>
        First, run the same ad against the two page versions. Keep the audience,
        spend and hours comparable. Carry the page version into the office
        record. Merge duplicate calls and forms, then match each unique inquiry
        to a completed inspection and a signed job.
      </p>
      <div className="r-note">
        <strong>Decision rule</strong> If forms rise and completed visits fall,
        check location fit, accidental duplicates and appointment confirmations.
        A cheaper form submission alone is a poor reason to raise the budget.
      </div>
    </Sheet>
  );
}

function Sales() {
  return (
    <Sheet chapter={5} title="Where do jobs fall through?">
      <p className="r-lead">
        A missed callback is visible here. Its effect on monthly sales is
        unknown. I’d need the owner’s figures before recommending a change in ad
        spend.
      </p>
      <h3>Try the sales worksheet</h3>
      <p>
        Use one month’s new repair inquiries. Follow those same people through
        today, count each once per step and leave unknowns blank. Include only
        estimates from completed visits. Enter the total signed contract value,
        before payments.
      </p>
      <SalesWorksheet />
      <p className="r-screen">
        Optional. The calculator works on this page without submitting or saving
        entries. N/A means the rate can’t be calculated yet.
      </p>
      <h3>How I’d read the numbers</h3>
      <ul className="r-lines">
        <li>
          <strong>Few inquiries book.</strong> Divide bookings by inquiries.
          Check service area and response times before judging lead quality.
          Then divide completed visits by bookings to isolate attendance.
        </li>
        <li>
          <strong>Visits stall.</strong> Match completed inspections to
          estimates. If there’s a gap, check which estimator owns the next
          update and when the report was sent.
        </li>
        <li>
          <strong>Estimates sit open.</strong> Divide signed jobs by estimates
          for the estimate close rate and by all inquiries for the lead close
          rate. Mark open decisions as pending. Revisit the group after the
          usual sales cycle.
        </li>
        <li>
          <strong>Job mix shifts.</strong> Divide total signed value by jobs
          signed. Compare repairs with repairs and replacements with
          replacements. Signed value can differ from cash collected.
        </li>
      </ul>
      <div className="r-note">
        <strong>Paid traffic only</strong> Divide campaign spend by completed
        inspections from that campaign, then by its signed jobs. Keep referrals
        separate. If no jobs have closed, leave the cost per job unknown.
      </div>
    </Sheet>
  );
}

function Inquiry() {
  return (
    <Sheet chapter={6} part="log" title="A leak over the kitchen">
      <p>
        Fictional mystery shop · One inquiry during office hours, with written
        permission to call and text. Written notes only. No recording,
        appointment or dispatch.
      </p>
      <div className="r-stats">
        {[
          ["2 min", "Auto-reply"],
          ["148 min", "First human reply"],
          ["18h 12m", "Past deadline when I asked again"],
        ].map(([value, label]) => (
          <div key={value}>
            <strong>{value}</strong>
            {label}
          </div>
        ))}
      </div>
      {log.map(([time, channel, entry], i) => (
        <div className="log-row" key={time}>
          <strong>0{i + 1}</strong>
          <span>{time}</span>
          <b>{channel}</b>
          <div>{entry}</div>
        </div>
      ))}
      <div className="r-note">
        <strong>What the timestamps mean</strong> Both reply times start at the
        9:14 AM text. The 3 PM promise starts a separate clock.
      </div>
      <div className="r-note">
        <strong>Did the call match the ad?</strong> Partly. At 11:49 I learned
        the inspector takes photos. I still don’t know if I’ll see the promised
        report before I’m asked to sign. Have the estimator confirm the timing
        and give the office a sample to share.
      </div>
    </Sheet>
  );
}

function Scorecard() {
  return (
    <>
      {[grades.slice(0, 3), grades.slice(3)].map((group, page) => (
        <Sheet
          chapter={7}
          key={page}
          title={page ? "From reply to inspection" : "The customer experience"}
          part={page ? "handoff" : undefined}
        >
          {!page && (
            <>
              <p>
                A means complete, B minor friction, C extra effort, D a major
                delay and F a missed commitment. These grades describe one
                exchange. The inspection and the sale are untested.
              </p>
              <div className="grade-index">
                {grades.map((g, i) => (
                  <a key={g.title} href={"#grade-" + i}>
                    <b>{g.grade}</b>
                    {g.title}
                  </a>
                ))}
              </div>
            </>
          )}
          {group.map((g) => (
            <div
              className="grade-row"
              id={"grade-" + grades.indexOf(g)}
              key={g.title}
            >
              <h3>
                <b>{g.grade}</b>
                {g.title}
              </h3>
              <p>
                <strong>Log {g.evidence}</strong> {g.impact}
              </p>
              <p>
                <strong>Action</strong> · {g.fix}
              </p>
              <p>
                <strong>Retest</strong> · {g.verify}
              </p>
            </div>
          ))}
          {page === 1 && (
            <>
              <h3>Words the office can use</h3>
              {scripts.map(([when, line]) => (
                <p key={when}>
                  <strong>{when}</strong> · “{line}”
                </p>
              ))}
            </>
          )}
        </Sheet>
      ))}
    </>
  );
}

function Campaigns() {
  return (
    <div id="campaigns" tabIndex={-1}>
      {campaigns.map((c, i) => (
        <Sheet
          chapter={8}
          key={c.channel}
          part={"campaign-" + (i + 1)}
          title={c.title}
        >
          <div className="grade-row">
            <strong>
              0{i + 1} / 03 · {c.channel}
              {i === 0 ? " · First choice" : ""}
            </strong>
            <p className="r-lead">{c.reason}</p>
            <p>
              <strong>Who it’s for</strong> · {c.audience}
            </p>
            <blockquote>“{c.hook}”</blockquote>
            <h3>How I’d run it</h3>
            <ol className="r-lines">
              {c.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p>
              <strong>Next step</strong> · {c.destination}
            </p>
            <p>
              <strong>Measure</strong> · {c.measure}
            </p>
            <div className="r-note">
              <strong>When to change course</strong> {c.decision}
            </div>
          </div>
        </Sheet>
      ))}
    </div>
  );
}

function Plan() {
  return (
    <Sheet chapter={9} title="The next 30 days">
      <p>
        Bring this page to the team meeting. Give each task one owner. If the
        same person handles several roles, block time for the office check
        before starting creative work.
      </p>
      {actions.map(([when, owner, title, step, check]) => (
        <div className="r-task" key={when}>
          <div>
            <strong>{when}</strong>
            {owner}
          </div>
          <div>
            <h3>{title}</h3>
            <p>{step}</p>
            <p>
              <strong>Check</strong> · {check}
            </p>
          </div>
        </div>
      ))}
      <a className="au-text r-screen" href="#report-top">
        Back to the top <ArrowUp size={16} />
      </a>
    </Sheet>
  );
}

export default function Page() {
  return (
    <Shell>
      <div className="au">
        <article className="report" id="report-top">
          <header className="r-hero">
            <div className="au-wrap">
              <div>
                <div className="r-label">Business Checkup · Sample report</div>
                <h1>
                  Cedar Bend <em>Roofing</em>
                </h1>
                <p>Marketing, branding &amp; sales audit</p>
                <div className="r-author">
                  <Image
                    alt=""
                    src="/brand/kalob-email.jpg"
                    width={42}
                    height={42}
                    unoptimized
                  />
                  By Kalob Adair <span>Fictional example</span>
                </div>
                <div className="r-controls">
                  <SampleVideo />
                  <PrintButton />
                </div>
              </div>
              <Image
                className="r-house"
                src="/brand/cedar-bend.svg"
                alt=""
                width={600}
                height={410}
                unoptimized
              />
            </div>
          </header>
          <div className="au-wrap r-body">
            <ReportMenu />
            <div className="r-pages">
              <Summary />
              <Market />
              <BrandReview />
              <Advertising />
              <Sales />
              <Inquiry />
              <Scorecard />
              <Campaigns />
              <Plan />
            </div>
          </div>
        </article>
        <aside className="au-end">
          <div className="au-wrap au-section au-line">
            <div>
              <h2>
                What would I find <em>in your business?</em>
              </h2>
              <p>
                In 5 to 7 days I’ll email you one link with your full report,
                three campaign ideas and a video I record for you. No call
                required. Campaign production and ad management are separate.
              </p>
            </div>
            <AuditLink />
          </div>
        </aside>
      </div>
    </Shell>
  );
}
