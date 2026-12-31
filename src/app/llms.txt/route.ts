import {
  audit,
  checkupLabel,
  engine,
  guarantee,
  notes,
  adTerms,
  creditTerms,
  serviceTerms,
} from "@/content/audit";
import { site } from "@/lib/site-config";
export function GET() {
  return new Response(
    `# ${site.brandName}

> ${site.companyDescription}

## Explore
${[
  [audit.name, audit.path],
  ["Sample scorecard", audit.path + "/sample"],
  ["Meet Kalob Adair", "/about"],
  ["Aurex Field Notes", "/resources"],
  ["Revenue Capture System", "/revenue-capture-system"],
  ["Results", "/results"],
  ["Anonymous roofing case study", "/results/roofing-revenue-system"],
  [engine.name, engine.path],
  ...notes.map((n) => [n.title, "/resources/" + n.slug]),
  ["Contractor guides", "/start-here"],
  ["Insights", "/insights"],
  ["Contact", "/contact"],
  ["Results methodology", "/results/methodology"],
  ["Privacy", "/privacy"],
  ["Terms", "/terms"],
  ["Results disclaimer", "/results-disclaimer"],
]
  .map(([label, path]) => `- [${label}](${site.url}${path})`)
  .join("\n")}

The ${checkupLabel} is a one-time purchase open to any service business. Written permission is required for unrecorded calls and texts. In 5 to 7 days, Kalob sends a log, seven grades, a prioritized plan and a personal video. An optional 30-minute call covers findings for 20 minutes and a sales offer for 10.

${guarantee.name}. ${guarantee.page}
[Full guarantee terms](${site.url}${guarantee.href})

The Growth Engine handles intake, scheduling, reminders, service updates, feedback and reactivation so staff can focus on customers. Custom on-site video shoots are outside the core scope.
Pricing is shared after the Checkup based on its findings. ${serviceTerms} ${creditTerms} ${adTerms} Full-time Growth Engine clients have one-roofer-per-metro exclusivity. The Checkup has no exclusivity.
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
