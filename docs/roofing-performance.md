# Roofing performance

Visit /private/roofing directly. Only a successful owner sign-in can request the report or save spend. A signed, secure, HTTP-only cookie lasts eight hours. No public-site scripts load here. Sign out on shared machines.

## Reading the report

- Pick the end date and the number of Central calendar days. Today is partial. Refresh for new visits. Narrow a range above 3,500 sessions.
- A session is a random identifier in one tab. It resets after 30 idle minutes or a campaign change. It cannot identify a person or connect different devices. Device and region are estimates. Playback measures elapsed playing time, including repeated portions. It cannot prove attention.
- The watch curve shows the share of starters playing each one-second interval. Milestones are not a sequential funnel. Coverage is unique footage. Completion requires an ended event with at least 95% coverage. A restart is a new play near the beginning after previous playback.
- Ad labels use numeric utm_content. A missing ad ID does not establish organic traffic. The additional events are RoofVSL25, RoofVSL50, RoofVSL75, RoofVSL95 and RoofVSLComplete on Meta and Fathom, plus RoofVSLStart and RoofVSLCheckout on Fathom. The existing Meta start and Whop Purchase remain separate. No additional Purchase event is sent.
- Import a daily, ad-level Meta CSV in USD with Day (YYYY-MM-DD), Ad ID (full digits) and Amount spent (USD). Export using matching dates and timezone. One row per ad and day, including explicit zeros. Entries replace matching dates. Cost per outcome uses the entire selected period. A missing date suppresses cost metrics. Use manual entries for missing days after checking Ads Manager. Spend is not synced automatically.
- Orders use signed, paid Whop receipts. The notification flow is independent. A matching checkout session links the order to the visit date. Orders with a roofing tag but no ID use payment receipt date in the separate unlinked count. Missing visits with an ID use the visit date. No visit, checkout click or intake can create a sale. Direct fallback links may lose attribution. Reconcile with Whop for refunds, missed callbacks and cross-device purchases. This is not Meta's attribution model.

## Operations

The production project assumes a dedicated AWS role through Vercel OIDC with Query and PutItem on AurexRoofingVideo in us-east-2. No static AWS keys. The pk and sk fields are strings. Visit sort keys use timestamp and random UUID. Sales use a hashed receipt for deduplication. Spend is keyed by date and ad. DynamoDB TTL uses expires in epoch seconds. Visits and sales expire at 90 days and are filtered during deferred deletion. Ad spend carries no session identity.

Use a fresh 32-byte random password from a password manager and store only its SHA-256 hexadecimal digest in ABL_OWNER_DIGEST. Rotate ABL_VIDEO_SECRET independently with a high entropy random value. Redeploy to invalidate previous sessions. Set ABL_VIDEO_ROLE to the scoped role ARN. Unset NEXT_PUBLIC_ROOFING_ANALYTICS and redeploy to pause new client tracking. Removing the role setting disables server writes and dashboard access. Do not provision real credentials for tests or preview.
