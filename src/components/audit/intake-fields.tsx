import { testConsent } from "@/lib/lead-schema";
import { useRef, useState } from "react";

export function IntakeFields({ errors }: { errors: Record<string, string> }) {
  const text = useRef<HTMLInputElement>(null);
  const [counts, setCounts] = useState({ newLeads: "", leadsWon: "" });
  const leads = Number(counts.newLeads),
    won = Number(counts.leadsWon);
  function numberField(
    name: string,
    label: string,
    example: string,
    usd = false,
  ) {
    return (
      <div className="l-field">
        <label htmlFor={name}>{label}</label>
        <input
          {...props(name)}
          type="text"
          inputMode={usd ? "decimal" : "numeric"}
          maxLength={24}
          autoComplete="off"
          placeholder={example}
          onChange={(e) => {
            if (name === "newLeads" || name === "leadsWon") {
              const v = e.currentTarget.value.trim();
              const count = /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(v)
                ? v.replaceAll(",", "")
                : "";
              setCounts((prev) => ({ ...prev, [name]: count }));
            }
          }}
        />
        {error(name)}
      </div>
    );
  }
  function error(name: string) {
    return (
      errors[name] && (
        <p className="l-field-error" id={name + "-error"}>
          {errors[name]}
        </p>
      )
    );
  }
  function props(name: string) {
    return {
      id: name,
      name,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? name + "-error" : undefined,
    };
  }
  function field(
    name: string,
    label: string,
    autoComplete = "off",
    placeholder = "",
    wide = false,
  ) {
    const phone = name === "phone" || name === "textNumber";
    return (
      <div className={"l-field" + (wide ? " is-wide" : "")}>
        <label htmlFor={name}>{label}</label>
        <input
          {...props(name)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          type={name === "email" ? "email" : phone ? "tel" : "text"}
          inputMode={name === "website" ? "url" : undefined}
          ref={name === "textNumber" ? text : undefined}
          required={name !== "website"}
          maxLength={name === "website" ? 500 : phone ? 30 : 254}
        />
        {error(name)}
      </div>
    );
  }
  return (
    <>
      <fieldset>
        <legend>
          <span>01</span>Your details
        </legend>
        <div className="l-form-grid">
          {field("firstName", "First name", "given-name")}
          {field("lastName", "Last name", "family-name")}
          {field("email", "Email used at Whop checkout", "email", "", true)}
        </div>
      </fieldset>
      <fieldset>
        <legend>
          <span>02</span>Your business
        </legend>
        <div className="l-form-grid">
          {field("businessName", "Business name", "organization")}
          {field("website", "Website (optional)", "url", "example.com")}
          {field("serviceArea", "Service area", "off", "City or region")}
          {field(
            "primaryService",
            "Service I should ask about",
            "off",
            "e.g. Roof repair",
          )}
          <div className="l-field is-wide">
            <label htmlFor="checkupFocus">
              What would you like me to pay attention to? (optional)
            </label>
            <textarea
              {...props("checkupFocus")}
              rows={2}
              maxLength={600}
              placeholder="People ask for estimates but rarely book. Where do we lose them?"
            />
            {error("checkupFocus")}
          </div>
        </div>
      </fieldset>
      <fieldset>
        <legend>
          <span>03</span>Last month’s numbers
        </legend>
        <p className="buyer-hint">
          This whole section is optional. Estimates are welcome. Leave unknowns
          blank and use 0 if you know there were none. Please leave out customer
          and patient details.
        </p>
        <h2 className="buyer-subhead">From inquiry to customer</h2>
        <p className="buyer-hint">
          Count each person who first reached out last calendar month once. Of
          those people, how many have bought, booked a visit or are still
          deciding? A booking can also turn into a sale.
        </p>
        <div className="l-form-grid">
          {numberField("newLeads", "New leads", "e.g. 40")}
          {numberField("leadsWon", "Leads closed into customers", "e.g. 10")}
          {numberField("leadsBooked", "Booked a visit or estimate", "e.g. 22")}
          {numberField("openLeads", "Still deciding", "e.g. 8")}
        </div>
        <div aria-live="polite" className="buyer-rate">
          {leads > 0 && counts.leadsWon && won <= leads ? (
            <p>
              <strong>
                {((100 * won) / leads).toLocaleString("en-US", {
                  maximumFractionDigits: 1,
                })}
                %
              </strong>{" "}
              of last month’s leads have become customers so far.
            </p>
          ) : null}
        </div>
        <h2 className="buyer-subhead">Customer value and marketing</h2>
        <p className="buyer-hint">
          Use typical revenue per customer in US dollars. Include repeat
          purchases in the lifetime figure.
        </p>
        <div className="l-form-grid">
          {numberField(
            "firstSaleUsd",
            "Average first sale ($)",
            "e.g. 750",
            true,
          )}
          {numberField(
            "lifetimeValueUsd",
            "Lifetime value per customer ($)",
            "e.g. 2,500",
            true,
          )}
          {numberField(
            "adSpendUsd",
            "Ad spend last month ($)",
            "e.g. 600",
            true,
          )}
          {numberField("missedCalls", "Missed calls last month", "e.g. 12")}
          <div className="l-field is-wide">
            <label htmlFor="topChannels">
              Where do your best leads come from?
            </label>
            <input
              {...props("topChannels")}
              autoComplete="off"
              maxLength={240}
              placeholder="Google Maps, referrals, Facebook ads…"
            />
            {error("topChannels")}
          </div>
          <div className="l-field is-wide">
            <label htmlFor="responseProcess">
              Who replies, how quickly, and what happens if a lead goes quiet?
            </label>
            <textarea
              {...props("responseProcess")}
              rows={3}
              maxLength={500}
              placeholder="Our office manager calls within an hour. We text once after sending an estimate."
            />
            {error("responseProcess")}
          </div>
        </div>
      </fieldset>
      <fieldset>
        <legend>
          <span>04</span>Your test plan
        </legend>
        <p className="buyer-hint">
          List the public numbers a customer would use. These are for the
          mystery shop only.
        </p>
        <div className="l-form-grid">
          {field("phone", "Business number to call", "off", "(555) 555-0100")}
          {field(
            "textNumber",
            "Business number to text",
            "off",
            "(555) 555-0100",
          )}
          <button
            className="buyer-copy"
            type="button"
            onClick={(e) => {
              const phone = e.currentTarget.form?.elements.namedItem("phone");
              if (phone instanceof HTMLInputElement && text.current) {
                if (!phone.value.trim()) {
                  phone.focus();
                  return;
                }
                text.current.value = phone.value;
                text.current.dispatchEvent(
                  new Event("input", { bubbles: true }),
                );
                text.current.focus();
              }
            }}
          >
            Use the call number for texts
          </button>
          <div className="l-field is-wide">
            <label htmlFor="challenge">
              When should I test? Include your time zone and any restrictions.
            </label>
            <textarea
              {...props("challenge")}
              required
              rows={3}
              maxLength={3000}
              placeholder="Monday to Thursday, 9 am to 4 pm Central. Avoid the emergency line and weekend crew."
            />
            {error("challenge")}
          </div>
          <div className="l-field is-wide buyer-permit">
            <label className="au-consent">
              <input
                {...props("authorization")}
                type="checkbox"
                required
                value="yes"
              />
              {testConsent}
            </label>
            {error("authorization")}
          </div>
        </div>
      </fieldset>
    </>
  );
}
