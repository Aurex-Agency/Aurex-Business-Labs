import Image from "next/image";
import { Shell } from "@/components/authority/shared";
import { ContactForm } from "@/components/studio/contact-form";
import { site } from "@/lib/site-config";
import "./intake.css";

export const metadata = {
  title: "Business Checkup intake",
  robots: { index: false, follow: false },
};
export default function Intake() {
  return (
    <Shell>
      <section
        className="l-form-section buyer"
        aria-label="Business Checkup intake"
      >
        <div className="au-wrap buyer-layout">
          <aside className="buyer-note">
            <span className="au-tab" aria-hidden="true" />
            <p className="au-label">Buyer intake</p>
            <h1>
              Your Business <em>Checkup.</em>
            </h1>
            <div className="buyer-person">
              <Image src={site.founderPhoto} alt="" width={64} height={64} />
              <div>
                <strong>Kalob Adair</strong>
                <br />
                Owner, Aurex Business Labs
              </div>
            </div>
            <p>
              Thanks for trusting me with this. I’ll use your answers to
              approach your business the way a real customer would. If you know
              last month’s numbers, they’ll help me see where a change could
              make the biggest difference.
            </p>
            <p>
              I’ll confirm the plan with you first. I won’t record calls, book
              an appointment or ask for a dispatch.
            </p>
            <div className="buyer-after">
              <strong>What you’ll get in 5 to 7 days</strong>
              <p>
                My call and text log, seven grades, what I’d fix first and a
                personal video walkthrough.
              </p>
            </div>
          </aside>
          <ContactForm intake />
        </div>
      </section>
    </Shell>
  );
}
