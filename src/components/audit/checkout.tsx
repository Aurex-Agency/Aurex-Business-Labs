"use client";
import { useRef, useState } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { audit, checkupLabel, guarantee } from "@/content/audit";
import { track } from "@/lib/analytics";
import { checkoutVisit } from "@/lib/roofing/watch";
import { captureAttribution } from "@/lib/attribution";
import {
  campaignTags,
  roofingPath,
  taggedCheckout,
} from "@/lib/checkup-attribution";
import {
  confirmationConsent,
  confirmationTerms,
  mobile,
} from "@/lib/checkup-text";

export function Checkout({ children }: { children?: React.ReactNode }) {
  const [opted, setOpted] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const number = useRef<HTMLInputElement>(null),
    email = useRef<HTMLInputElement>(null);
  // Whop sends the Meta checkout event on the hosted page.
  const begin = () =>
    track("begin_checkout", { provider: "whop" }, { meta: false });
  async function openCheckout(sms?: { phone: string; email: string }) {
    const roofing = window.location.pathname === roofingPath;
    const campaign = campaignTags(captureAttribution());
    setBusy(true);
    setError("");
    let url = audit.checkout;
    try {
      const result = await fetch("/api/checkup-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(sms ? 10000 : 3000),
        body: JSON.stringify({
          ...sms,
          consent: !!sms,
          ...(roofing && { page: roofingPath, videoSession: checkoutVisit() }),
          ...(Object.keys(campaign).length && { campaign }),
        }),
      });
      if (!result.ok) throw Error();
      const session = await result.json();
      if (
        typeof session.url !== "string" ||
        !session.url.startsWith("https://whop.com/checkout/")
      )
        throw Error();
      url = session.url;
    } catch {
      // A failed attribution lookup must never stop a direct purchase.
      if (sms) {
        setError(
          "I couldn’t set up the text. Try again or uncheck the box to continue with email only.",
        );
        setBusy(false);
        return;
      }
    }
    begin();
    window.location.assign(taggedCheckout(url, campaign, roofing));
    setBusy(false);
  }
  async function proceed() {
    const phone = number.current,
      buyer = email.current;
    if (!opted || busy || !phone || !buyer) return;
    if (!mobile(phone.value)) {
      setError("Enter a 10-digit US mobile number.");
      phone.focus();
      return;
    }
    if (!buyer.reportValidity()) return;
    await openCheckout({ phone: phone.value, email: buyer.value });
  }
  const details = (
    <>
      {children}
      <Link href={guarantee.href} className="buyer-guarantee">
        <span>
          <ShieldCheck size={16} aria-hidden="true" />
          {guarantee.name}
        </span>
        <span>{guarantee.button}</span>
      </Link>
    </>
  );
  const label = (
    <>
      Get my {checkupLabel} <ArrowUpRight size={18} aria-hidden="true" />
    </>
  );
  return (
    <div className="buyer-checkout">
      {!opted && (
        <a
          className="au-btn"
          href={audit.checkout}
          rel="noreferrer"
          aria-busy={busy}
          onClick={(event) => {
            if (window.location.pathname !== roofingPath) return begin();
            if (
              event.defaultPrevented ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            if (!busy) void openCheckout();
          }}
        >
          {busy ? "Opening Whop…" : label}
        </a>
      )}
      {!opted && details}
      <label className="buyer-opt">
        <input
          type="checkbox"
          disabled={busy}
          checked={opted}
          onChange={(e) => {
            setOpted(e.target.checked);
            setError("");
          }}
        />
        Text me a purchase confirmation too
      </label>
      {opted && (
        <div className="buyer-sms">
          <div>
            {confirmationConsent} {confirmationTerms}{" "}
            <Link href="/terms#text-messages">Terms</Link> ·{" "}
            <Link href="/privacy#text-messages">Privacy</Link>
          </div>
          <label>
            US mobile number
            <input
              ref={number}
              type="tel"
              autoComplete="tel"
              maxLength={30}
              required
              disabled={busy}
            />
          </label>
          <label>
            Email you’ll use at Whop
            <input
              ref={email}
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              disabled={busy}
            />
          </label>
          <div>
            Pay with this email within 24 hours to get the text. Your intake
            email is included either way.
          </div>
          {error && <strong role="alert">{error}</strong>}
          <button
            type="button"
            disabled={busy}
            className="buyer-proceed"
            onClick={proceed}
          >
            {busy ? "Opening Whop…" : "Continue to Whop"}{" "}
            <ArrowUpRight size={16} />
          </button>
          {details}
        </div>
      )}
    </div>
  );
}
