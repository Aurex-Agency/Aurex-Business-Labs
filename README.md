# Aurex Business Labs

Kalob Adair owns Aurex Business Labs, a marketing business serving service providers across industries. Roofing is the main example and case study. The $299 Business Checkup is the only online purchase. See [audit operations and launch checks](docs/AUDIT.md).

## Development

Use Node.js 22 or newer. Run `npm ci`, configure `.env.local` from `.env.example` without overwriting existing credentials, then `npm run dev`. Production delivery requires the server-only `GHL_WEBHOOK_URL`; missing or failed delivery returns an error. `LEAD_DEV_MODE=true` permits redacted local simulation only outside production.

## Source

- `src/content/audit.ts` and `src/components/audit` contain the offer, services, field notes, shared navigation and audit sections.

- `src/content/work.ts`: four approved portfolio projects.
- `src/components/learn`: original motion graphics, resource cards, scorecard, checklist, and reading paths.
- `src/content/resources.ts`: shared resource and lesson content. `npm run resources:build` generates the CSV and text downloads, also run before production builds.
- `src/components/studio`: retained portfolio interactions and contact form.
- `src/components/authority`: shared navigation, footer and editorial sections.
- `src/content/articles.ts`: educational articles.
- `src/lib/site-config.ts`: verified company facts and integrations.
- `src/lib/lead-schema.ts` and `src/app/api/leads/route.ts`: validation and delivery. Legacy payload support remains for already-open forms.
- `src/components/funnel` and `src/lib/funnel.ts`: legacy application handling and the existing booked page. New traffic goes to the Checkup.
- `src/lib/attribution.ts`: first/latest campaign attribution with expiry.
- `src/app/owner.css` provides the new shared brand and page styles over the base styles in `src/app/globals.css`. `src/app/checkup.css` covers the homepage, offer sections and printable report. `src/content/checkup.ts` holds the fictional report. The wordmark, bookmark and local fonts are under `public/brand`.
- The owner pages render static HTML with optional interactions. Retained guides use the shared LazyMotion provider and respect reduced motion.

## Routes

The homepage links to the Checkup, sample report, owner bio, Growth Engine and field notes. The old application redirects to the audit. Existing contractor tools and articles remain accessible. /call redirects to the Checkup. The legacy confirmation page remains outside the sitemap.

## Verification

Run `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:api`, `npm run test:e2e`, `npm run test:a11y` and `npm run test:visual`. The supported `npm run build -- --webpack` is used when local Turbopack worker binding is unavailable.

Playwright starts an isolated production server with webhook and external provider settings cleared. Never run submission tests against a live webhook. Set `PLAYWRIGHT_BASE_URL` only for a similarly isolated test server. Tests intercept remote analytics. Screenshots stay in ignored `artifacts/`. TypeScript excludes local duplicate filenames ending in ` 2.ts` or ` 2.tsx`; these pre-existing copies are not application sources and are not included in the PR.

Resource usage events record only the resource identifier. Scorecard values and checklist progress stay in page state and are never included in analytics or submitted to the lead endpoint. Downloads are ungated, and the resource pages include print styles.

## Deployment

Use a Node-compatible Next.js host; the API requires a server. Rebuild with intended production environment values after isolated regression testing. Analytics remain disabled without IDs and conversion events require confirmed delivery. See `docs/DEPLOYMENT.md`, `docs/LAUNCH_CHECKLIST.md` and `CONTENT_TODO.md`.
