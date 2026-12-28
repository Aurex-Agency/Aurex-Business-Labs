import { pageMeta } from "@/lib/seo";
import { Shell, Schema } from "@/components/authority/shared";
import { Close } from "@/components/audit/sections";
import { WorkGrid } from "@/components/studio/motion";
import { site } from "@/lib/site-config";
export const metadata = pageMeta(
  "Selected Work",
  "A closer look at websites and digital experiences from Aurex Business Labs. Individual businesses, distinctive design.",
  "/work",
);
export default function Work() {
  return (
    <Shell>
      <Schema
        data={{
          "@type": "CollectionPage",
          name: "Selected Work",
          url: `${site.url}/work`,
        }}
      />
      <div className="au">
        <section className="au-wrap au-section">
          <p className="au-label">Selected work</p>
          <h1>
            Websites <em>we’ve built.</em>
          </h1>
          <p>
            Take a look at how we’ve helped businesses explain what they do and
            make it easier for customers to reach them.
          </p>
        </section>
      </div>
      <section className="l-work-section" aria-label="Selected projects">
        <div className="l-wrap">
          <h2 className="sr-only">Selected projects</h2>
          <WorkGrid />
        </div>
      </section>
      <div className="au">
        <Close />
      </div>
    </Shell>
  );
}
