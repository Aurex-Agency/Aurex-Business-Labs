import { Suspense } from "react";
import { Shell } from "@/components/authority/shared";
import { ReturnMessage } from "./return-message";
import "./thank-you.css";

export const metadata = {
  title: "Business Checkup next steps",
  robots: { index: false, follow: false },
};

export default function CheckupReturn() {
  return (
    <Shell>
      <section className="checkup-return au-wrap">
        <p className="au-label">Business Checkup</p>
        <Suspense fallback={<p>Checking your return from Whop…</p>}>
          <ReturnMessage />
        </Suspense>
      </section>
    </Shell>
  );
}
