import type { NextConfig } from "next";
// The funnel may embed a Vimeo or Wistia player and a Calendly or white-label
// GHL calendar, so their origins are allowed as frames.
const origin = (value: string | undefined) => {
  try {
    const url = new URL(value || "");
    return url.protocol === "https:" ? url.origin : "";
  } catch {
    return "";
  }
};
// Resolve on the server at build time. Never let a URL select a payment environment.
const sandbox =
  process.env.VERCEL_ENV !== "production" &&
  process.env.NEXT_PUBLIC_WHOP_ENV === "sandbox";
const sandboxPlan = sandbox ? process.env.NEXT_PUBLIC_WHOP_SANDBOX_PLAN_ID : "";
if (sandbox && !/^plan_[a-zA-Z0-9]+$/.test(sandboxPlan ?? "")) {
  throw new Error(
    "Set NEXT_PUBLIC_WHOP_SANDBOX_PLAN_ID for the sandbox checkout.",
  );
}
const whopApi = sandbox
  ? "https://sandbox-api.whop.com"
  : "https://api.whop.com";
const frameSources = [
  "https://cdn.whop.com",
  // A calendar can redirect its own frame to /call/booked after a booking.
  "'self'",
  "https://*.leadconnectorhq.com",
  "https://*.gohighlevel.com",
  "https://*.msgsndr.com",
  "https://*.zoom.us",
  "https://www.googletagmanager.com",
  "https://player.vimeo.com",
  "https://fast.wistia.net",
  "https://fast.wistia.com",
  "https://calendly.com",
  // The Meta pixel sends larger events, such as Lead with advanced matching,
  // by posting a form inside a hidden facebook.com frame.
  "https://www.facebook.com",
  origin(process.env.FUNNEL_CALENDAR_URL),
  origin(process.env.NEXT_PUBLIC_GHL_CALENDAR_EMBED_URL),
];
const csp = (frameAncestors: string) =>
  `default-src 'self'; script-src 'self' https://cdn.whop.com 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://connect.facebook.net https://link.msgsndr.com https://cdn.usefathom.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' ${whopApi} https://*.google-analytics.com https://*.analytics.google.com https://*.google.com https://*.googletagmanager.com https://*.googleadservices.com https://*.doubleclick.net https://www.facebook.com https://connect.facebook.net https://backend.leadconnectorhq.com https://link.msgsndr.com https://cdn.usefathom.com; frame-src ${[...new Set(frameSources.filter(Boolean))].join(" ")}; media-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self' https://www.facebook.com; frame-ancestors ${frameAncestors}`;
const config: NextConfig = {
  env: { NEXT_PUBLIC_CHECKUP_TEST_PLAN: sandboxPlan || "" },
  poweredByHeader: false,
  agentRules: false,
  async redirects() {
    // Config redirects preserve campaign parameters before the landing page loads.
    return [
      {
        source: "/roofer-checkup/:path*",
        destination: "/business-checkup/:path*",
        statusCode: 301,
      },
      {
        source: "/marketing-audit/:path*",
        destination: "/business-checkup/:path*",
        statusCode: 301,
      },
      {
        source: "/local-visibility-engine",
        destination: "/local-growth-engine",
        statusCode: 301,
      },
      {
        source: "/ads-and-campaigns",
        destination: "/local-growth-engine",
        statusCode: 301,
      },
      {
        source: "/ai-brain-builds",
        destination: "/resources/what-goes-in-an-ai-brain",
        statusCode: 301,
      },
      { source: "/call", destination: "/business-checkup", statusCode: 301 },
      {
        source: "/apply",
        destination: "/business-checkup",
        statusCode: 301,
      },
      {
        source: "/approach",
        destination: "/revenue-capture-system",
        statusCode: 301,
      },
      {
        source: "/revenue-website",
        destination: "/revenue-capture-system",
        statusCode: 301,
      },
      {
        source: "/privacy-policy",
        destination: "/privacy",
        statusCode: 301,
      },
      {
        source: "/terms-of-service",
        destination: "/terms",
        statusCode: 301,
      },
      {
        source: "/revenue-website/thank-you",
        destination: "/business-checkup",
        statusCode: 301,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: csp("'none'"),
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/private/roofing",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
          },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        // A calendar may redirect to the booked page inside its own frame. The
        // page then moves itself to the top window, so allow framing by us.
        source: "/call/booked",
        headers: [
          { key: "Content-Security-Policy", value: csp("'self'") },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};
export default config;
