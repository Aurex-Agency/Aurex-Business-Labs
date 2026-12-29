import { NextRequest, NextResponse } from "next/server";
import {
  checkupMetrics,
  submissionSchema,
  type GhlLeadPayload,
} from "@/lib/lead-schema";
import {
  bottleneckKey,
  bottleneckPhase,
  routeApplication,
  routeTags,
  type FunnelBottleneck,
} from "@/lib/funnel";
export const runtime = "nodejs";
// Room for two bounded attribution snapshots plus backward-compatible aliases.
const MAX_BODY_BYTES = 96 * 1024;
const fail = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status });
const requests = new Map<string, { count: number; reset: number }>();
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  // NextURL normalizes loopback addresses; Host preserves the browser's origin.
  const host = request.headers.get("host");
  const requestOrigin = host
    ? `${request.nextUrl.protocol}//${host}`
    : request.nextUrl.origin;
  if (
    origin &&
    origin !== requestOrigin &&
    origin !== process.env.NEXT_PUBLIC_SITE_URL
  )
    return fail("Please submit the form from our website.", 403);
  // Per-instance protection. Deploy a shared edge/WAF limiter for distributed hosts.
  const now = Date.now();
  for (const [key, value] of requests)
    if (value.reset <= now) requests.delete(key);
  const key =
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const limit = requests.get(key) || { count: 0, reset: now + 60000 };
  if (limit.count >= 10 || (!requests.has(key) && requests.size >= 10000))
    return NextResponse.json(
      {
        success: false,
        message: "Too many requests. Please wait a minute and try again.",
      },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  limit.count++;
  requests.set(key, limit);
  if (!request.headers.get("content-type")?.includes("application/json"))
    return fail("Please submit a valid form.", 415);
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY_BYTES)
    return fail("Please shorten your response.", 413);
  let raw: unknown;
  try {
    const text = await request.text();
    if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES)
      return fail("Please shorten your response.", 413);
    raw = JSON.parse(text);
  } catch {
    return fail("Please check the form and try again.", 400);
  }
  const result = submissionSchema.safeParse(raw);
  if (!result.success) {
    const visibleFields = new Set([
      ...Object.keys(checkupMetrics),
      "checkupFocus",
      "firstName",
      "lastName",
      "businessName",
      "email",
      "phone",
      "website",
      "challenge",
      "role",
      "trade",
      "annualRevenue",
      "monthlyLeads",
      "marketingSpend",
      "primaryService",
      "serviceArea",
      "textNumber",
      "authorization",
      "jobValue",
      "bottleneck",
      "hasStaff",
      "capacity",
      "tracksSales",
      "investmentReady",
      "caseStudyInterest",
      "tradeOther",
      "leadSource",
      "staff",
    ]);
    const issues = result.error.issues.flatMap((issue) =>
      issue.code === "invalid_union"
        ? issue.errors
            .filter(
              (group) => !group.some((error) => error.path[0] === "sourcePage"),
            )
            .flat()
        : [issue],
    );
    const fieldErrors = Object.fromEntries(
      issues
        .filter((issue) => visibleFields.has(String(issue.path[0])))
        .map((issue) => [String(issue.path[0]), issue.message]),
    );
    return NextResponse.json(
      {
        success: false,
        message: Object.keys(fieldErrors).length
          ? "Please correct the highlighted fields. Your other answers are still here."
          : "This form could not be validated. Please reload the page and try again.",
        fieldErrors,
      },
      { status: 400 },
    );
  }
  const { companyWebsite, startedAt, ...lead } = result.data;
  if (companyWebsite)
    return fail(
      "The spam check was filled in, possibly by browser autofill. Please reload the page and enter your details manually.",
      400,
    );
  const age = Date.now() - startedAt;
  if (age < 2500 || age > 24 * 60 * 60 * 1000)
    return fail(
      "Please take a moment to review your answers, then try again. If this page has been open a day, refresh it.",
      400,
    );
  const receipt = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  // Preserve the original restrictions and numbers as individual fields too.
  let intakeNote: string | undefined;
  if (lead.sourcePage === "/business-checkup/intake") {
    const period = new Date(submittedAt);
    period.setUTCDate(1);
    period.setUTCMonth(period.getUTCMonth() - 1);
    const month = period.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
    const line = (label: string, value?: string, prefix = "") =>
      value ? label + " · " + prefix + value : undefined;
    intakeNote = [
      "Business Checkup | " + lead.businessName,
      lead.firstName + " " + lead.lastName + " | " + lead.email,
      line("Website", lead.website),
      line("Area", lead.serviceArea),
      line("Service", lead.primaryService),
      line("Focus", lead.checkupFocus),
      "Owner-reported figures | " + month + " | Estimates accepted",
      line("New leads", lead.newLeads),
      line("Booked", lead.leadsBooked),
      line("Won", lead.leadsWon),
      line("Still open", lead.openLeads),
      Number(lead.newLeads) > 0 && lead.leadsWon
        ? "Close rate to date · " +
          ((100 * Number(lead.leadsWon)) / Number(lead.newLeads)).toFixed(1) +
          "%"
        : undefined,
      line("Missed calls", lead.missedCalls),
      line("Ad spend", lead.adSpendUsd, "$"),
      line("Average first sale", lead.firstSaleUsd, "$"),
      line("Lifetime revenue per customer", lead.lifetimeValueUsd, "$"),
      line("Best sources", lead.topChannels),
      line("Response and follow-up", lead.responseProcess),
      line("Call", lead.phone),
      line("Text", lead.textNumber),
      line("Timing and restrictions", lead.challenge),
      "Written permission | " + submittedAt,
      lead.permissionText,
      "Intake ID | " + receipt,
    ]
      .filter(Boolean)
      .join("\n");
  }
  const funnel: Partial<ReturnType<typeof funnelDetails>> =
    lead.sourcePage === "/call" ? funnelDetails(lead, receipt) : {};
  // The /call ads funnel has its own GHL workflow. It never falls back to the
  // main website webhook: a missing funnel webhook fails like any other.
  const webhook =
    lead.sourcePage === "/call"
      ? process.env.FUNNEL_WEBHOOK_URL
      : lead.sourcePage === "/business-checkup/intake"
        ? process.env.GHL_CHECKUP_INTAKE_URL
        : process.env.GHL_WEBHOOK_URL;
  if (!webhook) {
    if (
      process.env.NODE_ENV !== "production" &&
      process.env.LEAD_DEV_MODE === "true"
    ) {
      console.info("[lead development simulation]", {
        receipt,
        fieldCount: Object.keys(lead).length,
        personalInformation: "REDACTED",
      });
      return NextResponse.json({
        success: true,
        receipt,
        development: true,
        ...(funnel.funnel && { route: funnel.funnel.route }),
      });
    }
    return fail(
      "We could not send your request right now. Your answers are still here. Please try again shortly.",
      503,
    );
  }
  try {
    const destination = new URL(webhook);
    if (destination.protocol !== "https:") throw new Error("Invalid endpoint");
    const response = await fetch(destination, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...lead,
        submittedAt,
        ...(intakeNote && { intakeNote }),
        receipt,
        ...funnel,
      } satisfies GhlLeadPayload),
      signal: AbortSignal.timeout(10000),
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Delivery unsuccessful");
    return NextResponse.json({
      success: true,
      receipt,
      ...(funnel.funnel && { route: funnel.funnel.route }),
    });
  } catch {
    return fail(
      "Your request could not be delivered. Your answers are saved on this page. Please try again.",
      502,
    );
  }
}

type FunnelLead = Omit<
  Extract<ReturnType<typeof submissionSchema.parse>, { sourcePage: "/call" }>,
  "companyWebsite" | "startedAt"
>;
// The route is decided here from the answers, never trusted from the browser.
// Campaign fields use the latest touch so GHL reports the ad that converted.
function funnelDetails(lead: FunnelLead, receipt: string) {
  const route =
    lead.stage === "partial"
      ? "partial"
      : (routeApplication(lead) ?? "partial");
  return {
    funnel: {
      route,
      tags: ["call-funnel", routeTags[route]],
      pipelineStage: "New Lead",
      callOpensOn: lead.bottleneck
        ? bottleneckPhase[lead.bottleneck as FunnelBottleneck]
        : undefined,
      bottleneckKey: lead.bottleneck
        ? bottleneckKey[lead.bottleneck as FunnelBottleneck]
        : undefined,
      trade: lead.trade === "Other" ? lead.tradeOther : lead.trade,
      leadSource: lead.attribution.utm_source,
      campaignName: lead.attribution.utm_campaign,
      adName: lead.attribution.utm_content,
      // Matches the browser Lead event ID so Meta can deduplicate CAPI events.
      metaEventId:
        route === "qualified" || route === "borderline" ? receipt : undefined,
    },
  };
}
