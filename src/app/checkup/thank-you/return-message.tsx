"use client";
import { useEffect } from "react";
import Link from "next/link";
import { roofingPath } from "@/lib/checkup-attribution";
import { useSearchParams } from "next/navigation";
import { audit, guarantee } from "@/content/audit";
import { measureReturn, returnState, testPlan } from "@/lib/checkup-return";

export function ReturnMessage() {
  const params = useSearchParams();
  const state = returnState(params);
  const retryPath = params.get("from") === "roofing" ? roofingPath : audit.path;
  useEffect(() => {
    measureReturn(params);
  }, [params]);

  if (state === "failed")
    return (
      <>
        <h1>Your payment didn’t go through.</h1>
        <p>
          Whop reported a failed or canceled checkout. You can return to the
          Business Checkup and try again.
        </p>
        <Link className="au-btn" href={retryPath + "#order"}>
          Back to checkout
        </Link>
      </>
    );
  if (state !== "succeeded")
    return (
      <>
        <h1>Check your email for confirmation.</h1>
        <p>
          We can’t confirm a payment from this page. If you just checked out,
          wait for Whop’s receipt and your intake email before trying again.
        </p>
        <Link className="au-btn" href="/contact">
          Contact Kalob
        </Link>
      </>
    );
  return (
    <>
      <h1>Thanks! Let’s get started.</h1>
      {testPlan ? (
        <p>
          Sandbox checkout complete. No real payment or intake email. The live
          form is disabled for this test.
        </p>
      ) : (
        <>
          <p>
            Once Whop confirms your payment, I’ll email you the intake link. You
            can also open the form here. Use your checkout email and tell me
            what you want me to test.
          </p>

          <Link href={audit.path + "/intake"} className="au-btn">
            Fill out my intake form
          </Link>
          <p>
            After I receive your intake and written permission, I’ll send your
            report, action plan and personal video walkthrough in 5 to 7 days.
          </p>
        </>
      )}
      <aside>
        <Link href={guarantee.href}>{guarantee.name}</Link>
        <p>{guarantee.button}</p>
      </aside>
    </>
  );
}
