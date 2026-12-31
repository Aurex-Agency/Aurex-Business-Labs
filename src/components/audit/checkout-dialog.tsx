"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ShieldCheck, X } from "lucide-react";
import { checkupLabel, creditLine, guarantee } from "@/content/audit";
import { testPlan } from "@/lib/checkup-return";
import type { CheckupSession } from "./whop-elements";
import styles from "./checkout-dialog.module.css";

export function CheckoutDialog({
  session,
  dismiss,
  opener,
}: {
  session: CheckupSession;
  dismiss: () => void;
  opener: HTMLElement;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const popup = dialog.current!;
    const host = target.current!;
    const controller = new AbortController();
    const { signal } = controller;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    popup.showModal();
    const fail = () => {
      if (signal.aborted) return;
      setState("error");
      controller.abort();
    };
    const timer = window.setTimeout(fail, 15000);
    import("./whop-elements")
      .then(({ mountCheckout }) =>
        mountCheckout(
          host,
          session,
          {
            onReady() {
              if (signal.aborted) return;
              clearTimeout(timer);
              setState("ready");
            },
            onError: fail,
          },
          signal,
        ),
      )
      .catch(fail);
    return () => {
      clearTimeout(timer);
      controller.abort();
      popup.close();
      document.documentElement.style.overflow = overflow;
      opener.focus({ preventScroll: true });
    };
  }, [session, opener]);

  return createPortal(
    <dialog
      className={styles.dialog}
      ref={dialog}
      aria-labelledby="checkup-title"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
    >
      <header>
        <h2 id="checkup-title">{checkupLabel}</h2>
        <button type="button" aria-label="Close checkout" onClick={dismiss}>
          <X aria-hidden="true" size={22} />
        </button>
      </header>
      <div className={styles.body}>
        {testPlan && <strong>Sandbox only. Use test payment details.</strong>}
        <p>{creditLine}</p>
        <a
          className={styles.promise}
          href={guarantee.href}
          target="_blank"
          rel="noreferrer"
        >
          <strong>
            <ShieldCheck size={17} aria-hidden="true" />
            {guarantee.name}
          </strong>
          {guarantee.button}
        </a>
        {state === "error" && (
          <p role="alert">
            The payment form couldn’t load. Use the secure link below to
            continue.
          </p>
        )}
        <a
          className={styles.fallback}
          data-error={state === "error"}
          href={session.url}
          rel="noreferrer"
        >
          Prefer to pay on Whop? Open the secure Whop checkout
        </a>
        {state === "loading" && <p role="status">Loading secure checkout…</p>}
        <div className={styles.host} ref={target} hidden={state === "error"} />
      </div>
    </dialog>,
    document.body,
  );
}
