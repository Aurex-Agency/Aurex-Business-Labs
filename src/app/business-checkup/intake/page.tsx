import { Shell } from "@/components/authority/shared";
import { ContactForm } from "@/components/studio/contact-form";
import Link from "next/link";

export const metadata = {
  title: "Business Checkup intake",
  robots: { index: false, follow: false },
};
export default function Intake() {
  return (
    <Shell>
      <div className="au">
        <div className="au-wrap au-section">
          <p className="au-label">For Whop buyers</p>
          <h1>
            Your Business Checkup <em>worksheet.</em>
          </h1>
        </div>
      </div>
      <section className="l-form-section" aria-label="Business Checkup intake">
        <div className="l-wrap l-form-layout">
          <aside className="l-form-aside">
            <h2>What can I test?</h2>
            <p>
              Use the email from your Whop receipt. I’ll verify your purchase
              and confirm the details with you before I call or text.
            </p>
            <p>
              Include the exact business numbers I should use. Tell me about any
              hours, teams or services to avoid. I won’t book an appointment or
              request a dispatch.
            </p>
            <p>
              Still deciding?{" "}
              <Link className="au-text" href="/business-checkup">
                Read about the Business Checkup
              </Link>
            </p>
          </aside>
          <ContactForm intake />
        </div>
      </section>
    </Shell>
  );
}
