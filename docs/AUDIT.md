# Business Checkup

Kalob Adair handles client conversations. Any service business can buy the $299 Business Checkup. It is the only online offer and has a one-time charge. Use the Whop plan URL in `src/content/audit.ts` with no session query. Verify its name, amount and one-time terms in a fresh browser before launch. The standard buy link still goes to Whop for modified clicks and visitors without JavaScript.

## Embedded checkout

The homepage and both Checkup pages use the same native dialog. On a normal click the site imports the typed `@whop/elements` loader and mounts Whop's Checkout element. The hosted link remains available during loading and after a 15-second timeout or an SDK error. Leave the card fields and payment permissions to Whop's frame. The [Elements setup guide](https://docs.whop.com/elements/latest/getting-started) and the loader's CSP helper identify `cdn.whop.com` for scripts and frames and `api.whop.com` for connections (`sandbox-api.whop.com` in sandbox). We skip the separate Whop Ads pixel. Extra wallet and bank providers are outside this allowlist. Test those methods separately before advertising them.

Roofing and SMS use `/api/checkup-checkout`. Pass the returned `ch_` ID as `checkoutConfiguration`, without overwriting server metadata. The hosted fallback uses the matching purchase URL. If the server cannot configure SMS, show a retry or email-only choice. Never move phone numbers, emails or consent fields into the URL. With no configuration, the email-only element uses the plan and allowed attribution metadata. The hosted plan fallback may lose receipt metadata. The roofing video ID joins the confirmed sale to the private watch report. The existing GHL payload is unchanged.

The [embed guide](https://docs.whop.com/developer/guides/embed-checkout) and [Checkout reference](https://docs.whop.com/elements/latest/checkout/overview) describe the return contract. The embed overrides the hosted intake redirect with the current origin's noindex `/checkup/thank-you`. A payment completion goes there in place. Off-site steps append `payment=pay_...` and `status`. Only `succeeded` with a payment ID shows intake instructions. Failed and canceled returns offer another try. Unknown results ask the buyer to wait for email. Never fulfill from this page, an SDK callback or a browser event.

### Sandbox review before launch

1. In a local or Vercel Preview build set `NEXT_PUBLIC_WHOP_ENV=sandbox` and `NEXT_PUBLIC_WHOP_SANDBOX_PLAN_ID` to the matching sandbox plan ID. Rebuild. No query switch exists. Vercel production ignores sandbox settings. Missing or malformed sandbox plans fail the build. Unset sandbox mode uses **real** Whop by default, including on previews.
2. Confirm the sandbox label and sandbox.whop.com fallback before testing. Use only [Whop sandbox test details](https://docs.whop.com/developer/quickstart). Sandbox bypasses live configurations, opt-in SMS, checkout conversion events and intake submission links. Leave production webhooks and analytics IDs unset on test builds. A sandbox plan tests payment UI and return routing. It cannot validate production SMS, Meta integration or GHL delivery.
3. Test the normal and declined paths, off-site returns, closing and reopening on iPhone, and the hosted fallback with the SDK blocked. Compare a single payment ID with Events Manager before enabling an alternate event source. Do not enable both purchase senders.

## Roofing ad measurement

The landing page is /business-checkup/roofing. Use Meta's Aurex Ad Account 1 and the dataset matching NEXT_PUBLIC_META_PIXEL_ID. Use campaign parameters such as `utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.id}}&utm_content={{ad.id}}&utm_term={{adset.id}}`. Keep buyer information out of URLs.

The site retains PageView, ViewContent, the roofing checkout signal and `begin_checkout`. It sends Meta InitiateCheckout once per embedded open for 299 USD. Check Events Manager for a second InitiateCheckout from Whop. Fathom has no new purchase event.

The [Whop JavaScript example](https://docs.whop.com/developer/guides/embed-checkout) offers an analytics callback. The 1.10.0 package source (`@whop/elements/index.js`, `@whop/elements-react/checkout.js` and its provider) loads the hosted runtime and forwards callbacks. It contains no direct Meta event implementation. The Whop Ads pixel option is separate. Neither source establishes whether the seller's Meta integration runs inside the frame or server-side for embeds. Check browser network requests and Meta Test Events, including browser/server source, payment ID, count, currency and value. A missing browser request alone cannot rule out a server event.

Keep `NEXT_PUBLIC_WHOP_EMBED_PURCHASE_SOURCE=whop` (default) so this site sends no Purchase. Only if Whop does not report embedded sales, rebuild with `site`. In that mode the return page requires a successful payment return matching a random checkout reference in this tab. It sends Purchase for 299 USD using the payment ID as eventID and saves an ID marker in localStorage to suppress repeats. No event fires from intake, a standalone return link, a failed return or a GHL trigger. This is browser attribution only. Blocked pixels, storage restrictions or a different return browser can lose events. A different Whop event ID cannot guarantee deduplication. Reconcile unique paid receipts and refunds in Whop.

## Fulfillment

Whop sends the seller payment emails and push alerts for purchases and renewals. Check these under Settings > Notifications > Payments in the Aurex Business Labs dashboard. The product and pricing option are both named Business Checkup. Use the payment record in Whop to verify each order, even if an alert is delayed. These notifications run independently of the GoHighLevel payment workflow below.

1. Check the paid order in Whop. The hosted configuration redirects buyers to [website intake](https://aurexbusinesslab.com/business-checkup/intake). The payment workflow notifies Kalob, emails the intake link to the buyer, creates a follow-up task and records the receipt. The buyer email source is in [checkup-welcome.html](email/checkup-welcome.html). HighLevel appends the SMS opt-out line automatically. Check delivery before resending anything.
2. The noindex intake posts to `/api/leads` using the dedicated server-only `GHL_CHECKUP_INTAKE_URL`. The intake workflow matches the contact by checkout email and saves `intakeNote` as a new note. The two test numbers stay in the note, separate from the opted-in mobile. The note includes optional estimates for the previous calendar month (UTC), close rate to date when available, typical customer values, service details, permission and restrictions. Blank values are omitted. The route fails closed if the intake workflow is missing. Old intake links redirect and older form submissions use the new sourcePage. Anyone can open this blank form. Match the email to the purchase and confirm authorization directly before work. Failed submissions retain answers on the page. An optional tab-scoped draft saves only business name, website, service area and priority service. Reconfirm permission each time. No customer records are served from this URL.
3. Agree on restrictions, scope, delivery timing and test channels with the buyer. Avoid recordings, bookings and dispatches. Flag test inquiries for cleanup. Review local competitors, brand, reviews, content, ads and landing pages. Use optional owner figures for close rates and job value. In 5 to 7 days, email one private link to the complete report and a personal walkthrough video. Include a written call and text log, seven customer experience grades, three campaign ideas with a first choice and a prioritized plan. Deliver everything before offering a call. The complimentary call after delivery is optional. Spend the first 20 minutes on findings and the last 10 pitching the package. Make sure the delivery email accepts replies.
4. For cancellations, disputes, refunds and unexpected totals, check Whop and reconcile the task manually. Pause the plan in Whop if needed.

## The Worth-It Guarantee

Worth-It Guarantee. If you feel your Business Checkup was not worth the $299 you paid, request a refund within 7 days of delivery by replying to your delivery email. You do not need to give a reason. We will refund the full $299 to your original payment method, and you keep the report and video. One guarantee applies per business. A refund cancels the 30-day credit toward Setup, and once the credit is applied to a Setup purchase, the Checkup is no longer refundable. This guarantee applies only to the Business Checkup, not to Setup or monthly services.

## Implementation

If you take the next step within 30 days, we'll credit 100% of your $299 Business Checkup payment toward setup.

The Aurex Local Growth Engine requires a separate agreement with a one-time setup and a 90-day minimum. Share pricing based on the Checkup findings, including setup, the introductory rate for the first 90 days and the ongoing monthly rate from month 4. Keep these amounts and any add-on prices out of public content and metadata.

Core work connects landing pages, video sales letters, scheduling, service updates, customer and patient follow-up, and win-back campaigns with GoHighLevel. Paid ad management is optional and outside the core retainer. Custom on-site video shoots are excluded. One full-time roofer per metro. No Checkup exclusivity.

## One optional purchase text

Direct Whop links still work for email-only checkout. The production-only Whop key has checkout configuration creation permission. Only when the buyer selects the text option does the server include the permission, its timestamp, a US-format number and a fingerprint of the buyer email. The signed event must match that email and arrive within 24 hours. Missing or invalid consent falls back to email. Never infer permission from a contact, the mystery shop numbers or the billing number.

The published workflow uses `audit_paid_sms` for the text path and `audit_paid` for email only. The text path sets the contact phone from `smsPhone`, checks for an exact match and sends one intake reminder. Respect SMS DND. Verify phone mapping, email, task and text in HighLevel execution history on the first opted-in order. A webhook acknowledgment does not confirm inbox or carrier delivery. Never replay a customer order to test.

## Signed payment handoff

Configure the server variables in `.env.example` only on the intended environment. Use a separate HTTPS workflow for `GHL_AUDIT_WEBHOOK_URL`. The workflow must upsert by the Whop payment ID in `receipt`, persist that key across workers and retries, and create a single task per paid order. Acknowledge only after durable receipt. The website sends an Idempotency-Key header and coalesces repeats for one hour per worker. Count purchases in Whop or by distinct reconciled payment ID.

Subscribe the account in `WHOP_ACCOUNT_ID` to Whop v1 `payment.succeeded` at `/api/whop`. Store the raw endpoint signing key in `WHOP_WEBHOOK_SECRET`. Test the dated payload against a sandbox transaction before enabling. The handler verifies the raw request via the Whop SDK, account, paid status, single plan, quantity and $299 USD subtotal and total. The workflow receives the event, source page, receipt, buyer email, amount, currency and intake path. Opted-in orders also include the mobile number, permission statement and opt-in time.

A 204 indicates delivery or an unrelated event. A 401 indicates failed verification. Review 400 and 422 for unexpected payloads, including differences due to taxes or discounts. A 502 or 503 requires checking delivery or configuration. Monitor failed deliveries and replay the original event through Whop after fixing the workflow. Reconcile paid orders against tasks, including after outages. Do not collect another payment.

## Review before launch

- Confirm that Whop displays the new offer name and routes paid buyers to the worksheet.
- Confirm the sample scoring rubric, three priorities, turnaround, cancellations and refund policy. Check contact details, rights for photos, clip and fonts, legal pages, and active campaign links.
- Verify the payment receipt, one task per payment, intake routing, failures and retries in staging. Automated tests use synthetic events and mocked delivery only.
- Record search and conversion baselines. Submit the sitemap to Search Console after launch, check canonical URLs and redirects, and monitor branded searches and relevant service queries. Review search summaries against the actual pages. Search placement and AI summaries are outside the site's control.
