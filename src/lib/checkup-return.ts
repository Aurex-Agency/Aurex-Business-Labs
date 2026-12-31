import { audit } from "@/content/audit";
import { metaStandard } from "@/lib/analytics";

export const testPlan = process.env.NEXT_PUBLIC_CHECKUP_TEST_PLAN;
export const hostedCheckout = testPlan
  ? `https://sandbox.whop.com/checkout/${testPlan}/`
  : audit.checkout;
const sitePurchase =
  !testPlan && process.env.NEXT_PUBLIC_WHOP_EMBED_PURCHASE_SOURCE === "site";
export const checkupValue = { value: audit.price, currency: "USD" };
const attemptKey = "abl:whop:attempt";
const paymentId = /^pay_[a-zA-Z0-9]{1,128}$/;

// Only correlate browser analytics. Neither browser state nor a return URL
// authorizes fulfillment. The signed payment webhook owns that decision.
export function checkoutReturnUrl(roofing = false) {
  const url = new URL("/checkup/thank-you", window.location.origin);
  if (roofing) url.searchParams.set("from", "roofing");
  if (sitePurchase) {
    try {
      const attempt = crypto.randomUUID();
      sessionStorage.setItem(attemptKey, attempt);
      url.searchParams.set("attempt", attempt);
    } catch {
      /* Payment still works with storage disabled. */
    }
  }
  return url;
}

export function returnState(query: URLSearchParams) {
  const status = query.get("status");
  const payment = query.get("payment") ?? "";
  if (query.getAll("status").length !== 1) return "pending";
  if (status === "failed" || status === "canceled" || status === "cancelled")
    return "failed";
  return status === "succeeded" &&
    paymentId.test(payment) &&
    query.getAll("payment").length === 1
    ? "succeeded"
    : "pending";
}

export function measureReturn(query: URLSearchParams) {
  if (!sitePurchase || returnState(query) !== "succeeded") return;
  const attempt = query.get("attempt");
  if (!attempt) return;
  const payment = query.get("payment")!;
  metaStandard("Purchase", payment, checkupValue, () => {
    try {
      const key = "abl:whop:purchase:" + payment;
      if (
        sessionStorage.getItem(attemptKey) !== attempt ||
        localStorage.getItem(key)
      )
        return false;
      localStorage.setItem(key, "1");
      sessionStorage.removeItem(attemptKey);
      return true;
    } catch {
      return false;
    }
  });
}
