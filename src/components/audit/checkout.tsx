"use client";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { audit, checkupLabel } from "@/content/audit";
import { track } from "@/lib/analytics";
import {
  confirmationConsent,
  confirmationTerms,
  mobile,
} from "@/lib/checkup-text";

export function Checkout() {
  const [opted, setOpted] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const number = useRef<HTMLInputElement>(null),
    email = useRef<HTMLInputElement>(null);
  const begin = () => track("begin_checkout", { provider: "whop" });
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
    setBusy(true);
    setError("");
    try {
      const result = await fetch("/api/checkup-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.value,
          email: buyer.value,
          consent: true,
        }),
      });
      if (!result.ok) throw Error();
      const { url } = await result.json();
      begin();
      window.location.assign(url);
    } catch {
      setError(
        "I couldn’t set up the text. Try again or uncheck the box to continue with email only.",
      );
      setBusy(false);
    }
  }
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
          onClick={begin}
        >
          {label}
        </a>
      )}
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
        </div>
      )}
    </div>
  );
}
