# Business Checkup

Kalob Adair handles client conversations. Any service business can buy the $299 Business Checkup. It is the only online offer and has a one-time charge. Use the Whop plan URL in `src/content/audit.ts` with no session query. Verify its name, amount and one-time terms in a fresh browser before launch. Checkout opens on Whop. The checkout click is measured as `begin_checkout` only.

## Roofing ad measurement

The landing page is /business-checkup/roofing. Use Meta's Aurex Ad Account 1 and the dataset matching NEXT_PUBLIC_META_PIXEL_ID. Use campaign parameters such as `utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.id}}&utm_content={{ad.id}}&utm_term={{adset.id}}`. Keep buyer information out of URLs.

The website sends PageView and ViewContent to Meta. The hosted Whop pixel owns InitiateCheckout and Purchase. Keep purchase events off the intake, website buttons, redirect and GHL automation to avoid duplicate sales. No browser event proves a payment. Reconcile against unique Whop payment IDs, including refunds, and check the actual Purchase event value and USD currency in Events Manager after a real order. A browser blocker can prevent pixel delivery.

Roofing clicks request a checkout configuration for the existing plan. The signed payment handoff keeps sourcePage stable for the existing workflow and adds checkoutPage, planId and any allowed campaign tags. A direct fallback link still works when the metadata service fails. Its tags can reach Whop, but the receipt may lack campaign metadata. Use the receipt to reconcile. Do not infer marketing consent from purchase data.

## Fulfillment

Whop sends the seller payment emails and push alerts for purchases and renewals. Check these under Settings > Notifications > Payments in the Aurex Business Labs dashboard. The product and pricing option are both named Business Checkup. Use the payment record in Whop to verify each order, even if an alert is delayed. These notifications run independently of the GoHighLevel payment workflow below.

1. Check the paid order in Whop. Whop redirects buyers to [website intake](https://aurexbusinesslab.com/business-checkup/intake). The payment workflow notifies Kalob, emails the intake link to the buyer, creates a follow-up task and records the receipt. The buyer email source is in [checkup-welcome.html](email/checkup-welcome.html). HighLevel appends the SMS opt-out line automatically. Check delivery before resending anything.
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
