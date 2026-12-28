"use client";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { contactSchema, intakeSchema, testConsent } from "@/lib/lead-schema";
import { captureAttribution } from "@/lib/attribution";
import { confirmedConversion, track } from "@/lib/analytics";
const draftKey = "aurex-audit-draft";
const draftFields = [
  "businessName",
  "website",
  "serviceArea",
  "primaryService",
];
function clearDraft() {
  try {
    sessionStorage.removeItem(draftKey);
  } catch {
    /* Storage is optional. */
  }
}
export function ContactForm({ intake = false }: { intake?: boolean }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const start = useRef(0);
  const status = useRef<HTMLDivElement>(null);
  const intakeForm = useRef<HTMLFormElement>(null);
  const draftStatus = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const form = intakeForm.current;
    if (!intake || !form || !draftStatus.current) return;
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (!raw) return;
      const draft = JSON.parse(raw);
      for (const name of draftFields) {
        const field = form.elements.namedItem(name);
        if (
          field instanceof HTMLInputElement &&
          !field.value &&
          typeof draft[name] === "string"
        )
          field.value = draft[name];
      }
      draftStatus.current.textContent =
        "Business details restored. Confirm your contact details and permissions before sending.";
    } catch {
      clearDraft();
    }
  }, [intake]);
  function saveDraft() {
    if (!intakeForm.current || !draftStatus.current) return;
    const data = new FormData(intakeForm.current);
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify(
          Object.fromEntries(draftFields.map((name) => [name, data.get(name)])),
        ),
      );
      draftStatus.current.textContent =
        "Saved. Return to this page in the same tab to resume.";
    } catch {
      draftStatus.current.textContent =
        "This browser couldn’t save your draft.";
    }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const values = new FormData(form);
    const parsed = (intake ? intakeSchema : contactSchema).safeParse(
      Object.fromEntries(values),
    );
    if (!parsed.success) {
      const errs = Object.fromEntries(
        parsed.error.issues.map((i) => [String(i.path[0]), i.message]),
      );
      setErrors(errs);
      setMessage(
        "A few details need another look. Your message is still here.",
      );
      const field = form.elements.namedItem(Object.keys(errs)[0]);
      if (field instanceof HTMLElement) field.focus();
      return;
    }
    setErrors({});
    setBusy(true);
    setMessage("Sending your message…");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          sourcePage: intake ? "/business-checkup/intake" : "/contact",
          companyWebsite: values.get("companyWebsite") || "",
          startedAt: start.current,
          attribution: captureAttribution(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setMessage(
          result.message || "Your message could not be sent. Please try again.",
        );
        setErrors(result.fieldErrors || {});
      } else {
        if (intake) clearDraft();
        setSent(true);
        setMessage(
          intake
            ? "Details received. I’ll match your email to your Whop purchase and confirm the test with you."
            : "Message received. Thanks for telling me about your business. I’ll be in touch.",
        );
        if (!intake) {
          track("contact_submit");
          confirmedConversion(result.receipt);
        }
      }
    } catch {
      setMessage(
        "We couldn’t connect. Your message is still here. Please try again.",
      );
    } finally {
      setBusy(false);
      requestAnimationFrame(() => status.current?.focus());
    }
  }
  return (
    <div className="l-form-card">
      <div
        role="status"
        aria-live="polite"
        tabIndex={-1}
        ref={status}
        className="l-form-status"
        data-tone={sent ? "success" : busy ? "pending" : "error"}
      >
        {message}
      </div>
      {sent ? (
        <div className="l-form-success">
          <Link className="l-text-link" href="/work">
            Explore the work <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <form
          ref={intakeForm}
          data-name={intake ? "Business Checkup intake" : "Contact form"}
          noValidate
          onSubmit={submit}
          onFocus={() => {
            if (!start.current) {
              start.current = Date.now();
              if (!intake) track("contact_start");
            }
          }}
        >
          <div className="l-form-grid">
            {[
              ["firstName", "First name", "given-name"],
              ["lastName", "Last name", "family-name"],
              ["email", intake ? "Whop email" : "Email", "email"],
              ["businessName", "Business name", "organization"],
              ["website", "Website (optional)", "url"],
              [
                "phone",
                intake ? "Business number to call" : "Phone (optional)",
                "tel",
              ],
              ...(intake
                ? [
                    [
                      "textNumber",
                      "Business number to text (can be the same)",
                      "off",
                    ],
                    ["serviceArea", "Service area", "off"],
                    ["primaryService", "Priority service", "off"],
                  ]
                : []),
            ].map(([name, label, autoComplete]) => (
              <div className="l-field" key={name}>
                <label htmlFor={name}>{label}</label>
                <input
                  id={name}
                  name={name}
                  autoComplete={autoComplete}
                  type={
                    name === "email"
                      ? "email"
                      : name === "phone" || name === "textNumber"
                        ? "tel"
                        : "text"
                  }
                  required={name !== "website" && (intake || name !== "phone")}
                  maxLength={name === "website" ? 500 : 254}
                  aria-invalid={!!errors[name]}
                  aria-describedby={errors[name] ? `${name}-error` : undefined}
                />
                {errors[name] && (
                  <p className="l-field-error" id={`${name}-error`}>
                    {errors[name]}
                  </p>
                )}
              </div>
            ))}
            <div className="l-field is-wide">
              {intake && (
                <>
                  <label className="au-consent">
                    <input
                      type="checkbox"
                      required
                      name="authorization"
                      value="yes"
                      aria-invalid={!!errors.authorization}
                      aria-describedby={
                        errors.authorization ? "authorization-error" : undefined
                      }
                    />
                    {testConsent}
                  </label>
                  {errors.authorization && (
                    <p id="authorization-error" className="l-field-error">
                      {errors.authorization}
                    </p>
                  )}
                </>
              )}
              <label htmlFor="challenge">
                {intake
                  ? "When should I test? Include hours and any restrictions."
                  : "What are you thinking about?"}
              </label>
              <textarea
                name="challenge"
                id="challenge"
                rows={4}
                required
                maxLength={3000}
                placeholder="Lead response, open estimates, repeat business, or another question…"
                aria-invalid={!!errors.challenge}
                aria-describedby={
                  errors.challenge ? "challenge-error" : undefined
                }
              />
              {errors.challenge && (
                <p id="challenge-error" className="l-field-error">
                  {errors.challenge}
                </p>
              )}
            </div>
          </div>
          <div className="l-honeypot" aria-hidden="true">
            <label htmlFor="companyWebsite">Leave this empty</label>
            <input
              id="companyWebsite"
              name="companyWebsite"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <p className="l-small l-form-legal">
            We’ll use these details to respond to your message. Please don’t
            include passwords or sensitive customer information.{" "}
            <Link className="l-inline" href="/privacy">
              Privacy policy
            </Link>
            .
          </p>
          {intake && (
            <div className="au-draft">
              <p className="l-small">
                Save only the business name, website, service area and priority
                service in this tab. Use a private device.
              </p>
              <button type="button" className="au-text" onClick={saveDraft}>
                Save draft
              </button>
              <button
                type="button"
                className="au-text"
                onClick={() => {
                  clearDraft();
                  if (draftStatus.current)
                    draftStatus.current.textContent =
                      "Saved draft cleared. The current form hasn’t changed.";
                }}
              >
                Clear saved draft
              </button>
              <p className="l-small" aria-live="polite" ref={draftStatus} />
            </div>
          )}
          <div className="l-form-submit">
            <button type="submit" disabled={busy} className="l-button">
              {busy
                ? "Sending…"
                : intake
                  ? "Send Checkup details"
                  : "Send your message"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
