import Link from "next/link";
import { Shell } from "@/components/authority/shared";
import { Close } from "@/components/audit/sections";
import { PrintButton } from "@/components/audit/controls";
import { actions, campaigns, grades, log, scripts } from "@/content/checkup";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Sample Business Checkup report",
  "A fictional walkthrough of seven customer experience grades, a call and text log, practical fixes and campaign ideas.",
  "/business-checkup/sample",
);
function Mark({ n }: { n: number }) {
  return (
    <div className="mark">
      Aurex Business Labs · Fictional sample <span>0{n} / 05</span>
    </div>
  );
}
export default function Page() {
  return (
    <Shell>
      <div className="au">
        <article className="report">
          <nav className="report-menu" aria-label="Sample report">
            <Link href="#log">Log</Link>
            <Link href="#grades">Grades</Link>
            <Link href="#plan">Fixes</Link>
            <Link href="#campaigns">Campaigns</Link>
            <PrintButton />
          </nav>
          <section>
            <Mark n={1} />
            <h1>Cedar Bend Roofing</h1>
            <p>
              <strong>
                Sample Business Checkup · Fictional company and test data.
              </strong>{" "}
              One homeowner inquiry about a kitchen leak. Calls are unrecorded.
              Entries are written notes.
            </p>
            <div className="finding">
              Fix the missed callback first. A two-minute auto-reply looked
              fast. A person took 148 minutes to reply, and I had to chase the
              promised inspection times.
            </div>
            <div className="grade-index">
              {grades.map((g, i) => (
                <a key={g.title} href={"#grade-" + i}>
                  <b>{g.grade}</b>
                  {g.title}
                </a>
              ))}
            </div>
            <h2 id="log">Call and text log</h2>
            {log.map(([time, channel, entry], i) => (
              <div className="log-row" key={time}>
                <strong>0{i + 1}</strong>
                <time>{time}</time>
                <b>{channel}</b>
                <span>{entry}</span>
              </div>
            ))}
          </section>
          {[grades.slice(0, 3), grades.slice(3)].map((group, page) => (
            <section key={page}>
              <Mark n={page + 2} />
              <h2 id={page ? "handoff" : "grades"}>
                {page
                  ? "From reply to appointment"
                  : "From first ring to first reply"}
              </h2>
              {!page && (
                <p>
                  <strong>How I grade each step</strong> · A means complete, B
                  means minor friction, C means extra effort, D means a major
                  delay and F means a missed commitment. I flag untested steps
                  separately. One inquiry is a snapshot, so I don’t average
                  these grades into a prediction.
                </p>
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
                    <strong>Log {g.evidence}</strong>
                  </p>
                  <p>{g.impact}</p>
                  <p>
                    <strong>Fix</strong> · {g.fix}
                  </p>
                  <p>
                    <strong>Retest</strong> · {g.verify}
                  </p>
                </div>
              ))}
            </section>
          ))}
          <section id="plan">
            <Mark n={4} />
            <h2>What I’d fix first</h2>
            {actions.map(([when, owner, title, step, metric]) => (
              <div className="grade-row" key={when}>
                <strong>
                  {when} · {owner}
                </strong>
                <h3>{title}</h3>
                <p>{step}</p>
                <p>
                  <strong>Check</strong> · {metric}
                </p>
              </div>
            ))}
            <h2>Words to borrow</h2>
            {scripts.map(([when, line]) => (
              <p key={when}>
                <strong>{when}</strong> · “{line}”
              </p>
            ))}
          </section>
          <section id="campaigns">
            <Mark n={5} />
            <h2>Campaigns I’d test next</h2>
            <p>
              Illustrative ideas for this fictional roofer. Campaign production
              and ad management are separate from the Checkup.
            </p>
            <div className="finding">
              Before spending money, run the callback process for a full week.
              If promises are still slipping, fix coverage first.
            </div>
            {campaigns.map(
              ([channel, headline, audience, creative, metric]) => (
                <div className="grade-row" key={channel}>
                  <strong>{channel}</strong>
                  <h3>{headline}</h3>
                  <p>
                    <strong>Audience</strong> · {audience}
                  </p>
                  <p>
                    <strong>Creative</strong> · {creative}
                  </p>
                  <p>
                    <strong>Measure</strong> · {metric}
                  </p>
                </div>
              ),
            )}
            <p>
              Test one change at a time. Compare similar weeks, keep a record of
              spend and follow jobs through payment before drawing conclusions.
            </p>
          </section>
        </article>
        <Close />
      </div>
    </Shell>
  );
}
