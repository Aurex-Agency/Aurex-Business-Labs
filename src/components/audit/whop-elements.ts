import { loadWhop } from "@whop/elements";
import { audit } from "@/content/audit";
import { checkoutReturnUrl, testPlan } from "@/lib/checkup-return";
import { roofingPath } from "@/lib/checkup-attribution";

export type CheckupSession = {
  url: string;
  id?: string;
  roofing: boolean;
  campaign: Record<string, string>;
  videoSession?: string;
};

type ElementEvents = { onReady: () => void; onError: () => void };
export async function mountCheckout(
  target: HTMLElement,
  session: CheckupSession,
  events: ElementEvents,
  signal: AbortSignal,
) {
  if (signal.aborted) return;
  const elements = await loadWhop().retry();
  if (signal.aborted) return;
  const { id, roofing, campaign, videoSession } = session;
  const returnUrl = checkoutReturnUrl(roofing);
  let completed = false;
  const checkout = elements({
    environment: testPlan ? "sandbox" : "production",
    skipPixel: true,
  }).checkout.create({
    // Never overwrite the configuration's server-bound consent metadata.
    ...(testPlan
      ? { plan: testPlan }
      : id
        ? { checkoutConfiguration: id }
        : {
            plan: audit.planId,
            metadata: {
              checkup_page: roofing ? roofingPath : audit.path,
              ...campaign,
              ...(videoSession && { abl_visit: videoSession }),
            },
          }),
    ...(!testPlan && {
      attribution: {
        source: roofing ? "roofing" : undefined,
        utmSource: campaign.utm_source,
        utmMedium: campaign.utm_medium,
        utmCampaign: campaign.utm_campaign,
        utmContent: campaign.utm_content,
        utmTerm: campaign.utm_term,
      },
    }),
    returnUrl: returnUrl.href,
    onComplete(event) {
      if (signal.aborted || completed || event.result !== "payment") return;
      const { paymentId } = event;
      completed = true;
      returnUrl.searchParams.set("status", "succeeded");
      returnUrl.searchParams.set("payment", paymentId);
      window.location.replace(returnUrl.href);
    },
  });
  signal.addEventListener("abort", () => checkout.destroy(), { once: true });
  checkout.create("checkout", events).mount(target);
}
