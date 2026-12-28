import { site } from "@/lib/site-config";
import { pageMeta } from "@/lib/seo";
import { Shell } from "@/components/authority/shared";
import { ContactLink } from "@/components/authority/interactions";
import { ContactForm } from "@/components/studio/contact-form";
export const metadata = pageMeta(
  "Start a Conversation",
  "Tell Aurex Business Labs what you are thinking about. Customer acquisition, lead handling, recovery or repeat business.",
  "/contact",
);
export default function Contact() {
  return (
    <Shell>
      <div className="au">
        <div className="au-wrap au-section">
          <p className="au-label">Get in touch</p>
          <h1>
            Talk to <em>Kalob.</em>
          </h1>
        </div>
      </div>
      <section
        className="l-form-section"
        aria-label="Contact Aurex Business Labs"
      >
        <div className="l-wrap l-form-layout">
          <aside className="l-form-aside">
            <h2>What’s on your mind?</h2>
            <p>
              Share what’s working, what isn’t, or what you want to do
              differently. I’ll get back to you personally.
            </p>
            {(site.email || site.phone) && (
              <div className="l-direct">
                <p className="l-eyebrow is-muted">Prefer a direct line?</p>
                {site.email && (
                  <ContactLink
                    href={`mailto:${site.email}`}
                    event="email_click"
                  >
                    {site.email}
                  </ContactLink>
                )}
                {site.phone && (
                  <ContactLink href={`tel:${site.phone}`} event="phone_click">
                    {site.phone}
                  </ContactLink>
                )}
              </div>
            )}
          </aside>
          <ContactForm />
        </div>
      </section>
    </Shell>
  );
}
