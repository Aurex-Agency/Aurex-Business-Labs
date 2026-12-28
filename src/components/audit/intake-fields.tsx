import { testConsent } from "@/lib/lead-schema";
import { useRef } from "react";

export function IntakeFields({ errors }: { errors: Record<string, string> }) {
  const text = useRef<HTMLInputElement>(null);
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
          <span>03</span>Your test plan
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
