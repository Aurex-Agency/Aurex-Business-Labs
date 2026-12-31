import {
  ArrowDown,
  CalendarCheck,
  CirclePlay,
  ClipboardList,
  HeartHandshake,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import { Shell, Schema } from "@/components/authority/shared";
import { Close, Proof } from "@/components/audit/sections";
import { AuditLink } from "@/components/audit/controls";
import { engine, creditTerms, serviceTerms, adTerms } from "@/content/audit";
import { journeys, stages } from "@/content/growth";
import { organization, pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  engine.name,
  engine.description + " " + adTerms,
  engine.path,
);
const icons = [
  CirclePlay,
  ClipboardList,
  CalendarCheck,
  MessageSquareText,
  HeartHandshake,
  RotateCcw,
];

function Examples() {
  return (
    <fieldset className="gx-examples">
      <legend className="sr-only">Choose an example customer journey</legend>
      <span className="au-tab" aria-hidden="true" />
      <p className="au-label">Choose an example</p>
      <div className="gx-switch">
        {journeys.map(({ id, label }, i) => (
          <label key={id}>
            <input
              className="sr-only"
              type="radio"
              name="journey"
              value={id}
              defaultChecked={i === 0}
              aria-controls={"example-" + id}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {journeys.map(({ id, label, title, steps }) => (
        <div className="gx-example" key={id} id={"example-" + id}>
          <h2>
            <span className="sr-only">{label} example. </span>
            {title}
          </h2>
          <ol>
            {steps.map(([step, story]) => (
              <li key={step}>
                <strong>{step}</strong> {story}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </fieldset>
  );
}

function Inside() {
  return (
    <section id="inside" className="au-section au-wrap">
      <div className="gx-intro">
        <p className="au-label">What I build</p>
        <h2>
          From the first click <em>to the next visit.</em>
        </h2>
        <p>
          I start by walking through one service with your team. We decide what
          a customer needs at each step, what the system can do on its own and
          which questions deserve a real conversation.
        </p>
      </div>
      {stages.map(({ title, scope, example, build, handoff, measure }, i) => {
        const Icon = icons[i];
        return (
          <article className="gx-stage" key={scope}>
            <div>
              <p className="au-label">
                <Icon aria-hidden="true" size={21} />0{i + 1} / {scope}
              </p>
              <h3>{title}</h3>
              <p>{example}</p>
            </div>
            <div>
              <p>{build}</p>
              <p>
                <strong>Where your team steps in</strong>
                {handoff}
              </p>
              <details>
                <summary>What I’d measure</summary>
                <p>{measure}</p>
              </details>
            </div>
          </article>
        );
      })}
    </section>
  );
}

function Price() {
  return (
    <section id="pricing" className="au-section au-wrap au-split gx-price">
      <div>
        <p className="au-label">Pricing and scope</p>
        <h2>
          The system works <em>without buying ads.</em>
        </h2>
        <p>
          People can arrive through a referral, a search, your website or a past
          visit. The core work is making sure those people get a useful answer
          and a clear next step.
        </p>
        <p>
          I build the landing pages and video sales letters into that
          experience. Custom on-site video shoots are outside the core retainer.
        </p>
        <p>
          For full-time roofing work, I serve one roofer per metro. Any service
          business can buy the $299 Business Checkup. You can use the findings
          yourself or discuss the Growth Engine with me afterward.
        </p>
        <AuditLink />
      </div>
      <aside className="au-order">
        <span className="au-tab" />
        <h3>Setup and service</h3>
        <p>
          <strong>One-time Setup</strong>
          <br />
          {creditTerms}
        </p>
        <p>
          <strong>Monthly service</strong>
          <br />
          {serviceTerms}
        </p>
        <p>
          <strong>How pricing works</strong>
          <br />
          After your Checkup, I’ll explain what I recommend and share the setup
          cost, the introductory rate for the first 90 days and the monthly rate
          from month 4.
        </p>
        <p className="gx-extra">
          <strong>Optional paid ads</strong>
          <br />
          {adTerms}
        </p>
      </aside>
    </section>
  );
}

export default function Page() {
  return (
    <Shell>
      <Schema
        data={[
          organization,
          {
            "@type": "Service",
            name: engine.name,
            provider: { "@id": organization["@id"] },
            description: [
              engine.description,
              creditTerms,
              serviceTerms,
              adTerms,
            ].join(" "),
            serviceType: stages.map((s) => s.scope),
          },
        ]}
      />
      <div className="au">
        <section className="gx-hero">
          <div className="au-wrap au-section au-split">
            <div>
              <p className="au-label">
                Customer experience for service businesses
              </p>
              <h1>
                Aurex Local <em>Growth Engine</em>
              </h1>
              <p>Give your team more time to take care of people.</p>
              <p>
                I’m Kalob. I build the pages and videos that help someone choose
                you, then connect booking, service updates and repeat visits in
                GoHighLevel. Your team can answer a real question instead of
                copying form details or chasing confirmations.
              </p>
              <div className="au-actions">
                <a className="au-btn" href="#inside">
                  See what I build <ArrowDown size={18} />
                </a>
                <a className="au-text" href="#pricing">
                  See setup and service terms
                </a>
              </div>
            </div>
            <Examples />
          </div>
        </section>
        <Inside />
        <section className="call-split">
          <div className="au-wrap au-section au-split">
            <div>
              <p className="au-label">The first 90 days</p>
              <h2>
                How I know it’s <em>working.</em>
              </h2>
            </div>
            <div>
              <h3>Walk it like a customer.</h3>
              <p>
                I start with the path people actually take. For example, we can
                submit a test request, book a visit, change the time and check
                that the original reminder disappears.
              </p>
              <h3>Look at the exceptions.</h3>
              <p>
                A full calendar can hide a service problem. If visits are
                getting booked but people keep calling for directions, I’d fix
                the confirmation. If questions sit unanswered, I’d look at who
                owns them.
              </p>
              <h3>Compare the work before and after.</h3>
              <p>
                We can compare completed visits, repeat bookings and unresolved
                requests, then ask your staff which tasks they still do twice.
                That tells me where to adjust the system next.
              </p>
            </div>
          </div>
        </section>
        <Price />
        <Proof />
        <Close />
      </div>
    </Shell>
  );
}
