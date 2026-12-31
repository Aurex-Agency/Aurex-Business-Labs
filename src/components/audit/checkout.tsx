"use client";
import { useRef, useState } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { checkupLabel, creditLine, guarantee } from "@/content/audit";
import { CheckoutDialog } from "./checkout-dialog";
import type { CheckupSession } from "./whop-elements";
import { checkupValue, hostedCheckout, testPlan } from "@/lib/checkup-return";
import { metaStandard, track } from "@/lib/analytics";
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
  const [opened, setOpened] = useState<{
    session: CheckupSession;
    opener: HTMLElement;
  } | null>(null);
  async function openCheckout(
    opener: HTMLElement,
    sms?: { phone: string; email: string },
  ) {
    if (busy || opened) return;
    const roofing = window.location.pathname === roofingPath;
    const campaign = testPlan ? {} : campaignTags(captureAttribution());
    const videoSession = roofing && !testPlan ? checkoutVisit() : undefined;
    setBusy(true);
    setError("");
    let url = hostedCheckout;
    let id: string | undefined;
    if (!testPlan && (roofing || sms)) {
      try {
        const result = await fetch("/api/checkup-checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(sms ? 10000 : 3000),
          body: JSON.stringify({
            ...sms,
            consent: !!sms,
            ...(roofing && { page: roofingPath, videoSession }),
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
        if (
          typeof session.id === "string" &&
          /^ch_[a-zA-Z0-9]+$/.test(session.id)
        )
          id = session.id;
      } catch {
        if (sms) {
          setError(
            "I couldn’t set up the text. Try again or uncheck the box to continue with email only.",
          );
          setBusy(false);
          return;
        }
      }
    }
    setBusy(false);
    if (!opener.isConnected) return;
    if (!testPlan) {
      track("begin_checkout", { provider: "whop" }, { meta: false });
      url = taggedCheckout(url, campaign, roofing);
      // Older APIs may return only the hosted link. Keep its consent binding.
      if (
        (sms && !id) ||
        typeof HTMLDialogElement === "undefined" ||
        !HTMLDialogElement.prototype.showModal
      ) {
        window.location.assign(url);
        return;
      }
      metaStandard("InitiateCheckout", undefined, checkupValue);
    }
    setOpened({
      session: { url, roofing, campaign, videoSession, id },
      opener,
    });
  }
  async function proceed(event: React.MouseEvent<HTMLButtonElement>) {
    const phone = number.current,
      buyer = email.current;
    if (!opted || busy || !phone || !buyer) return;
    if (!mobile(phone.value)) {
      setError("Enter a 10-digit US mobile number.");
      phone.focus();
      return;
    }
    if (!buyer.reportValidity()) return;
    await openCheckout(event.currentTarget, {
      phone: phone.value,
      email: buyer.value,
    });
  }
  const details = (
    <>
      {children ?? <small className="buyer-credit">{creditLine}</small>}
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
          href={hostedCheckout}
          aria-haspopup="dialog"
          rel="noreferrer"
          aria-busy={busy}
          onClick={(event) => {
            if (
              event.defaultPrevented ||
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            void openCheckout(event.currentTarget);
          }}
        >
          {busy ? "Opening Whop…" : label}
        </a>
      )}
      {!opted && details}
      {opened && <CheckoutDialog {...opened} dismiss={() => setOpened(null)} />}
      {!testPlan && (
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
      )}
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
