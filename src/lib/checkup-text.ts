export const confirmationConsent =
  "I agree to one automated text from Aurex Business Labs confirming my Business Checkup purchase and reminding me to fill out the emailed intake form.";
export const confirmationTerms =
  "Optional. Consent is not required to buy. Message and data rates may apply. Reply STOP to opt out or HELP for help.";
export function mobile(value: unknown) {
  if (typeof value !== "string" || value.length > 30) return null;
  const digits = value.replace(/[ ().-]/g, "").replace(/^\+?1/, "");
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) ? "+1" + digits : null;
}
