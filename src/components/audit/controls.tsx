"use client";
import { Checkout } from "./checkout";
import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, Menu, Play, X } from "lucide-react";
import { track } from "@/lib/analytics";
import { audit, checkupLabel, engine } from "@/content/audit";

export function AuditLink({ checkout = false }: { checkout?: boolean }) {
  return checkout ? (
    <Checkout />
  ) : (
    <Link
      href={audit.path}
      className="au-btn"
      onClick={() => track("audit_cta_click")}
    >
      {checkupLabel} <ArrowRight size={18} />
    </Link>
  );
}

function Links({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav aria-label={mobile ? "Mobile navigation" : "Main navigation"}>
      <Link href={audit.path + "/sample"}>Sample report</Link>
      <Link href={engine.path}>Growth Engine</Link>
      <Link href="/about">Meet Kalob</Link>
      <Link href="/resources">Field notes</Link>
    </nav>
  );
}
export function Navigation() {
  const intake = usePathname() === audit.path + "/intake";
  const action = intake ? (
    <Link className="au-btn" href="/contact">
      Contact Kalob <ArrowRight size={18} />
    </Link>
  ) : (
    <AuditLink />
  );
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Links />
      {action}
      <button
        className="au-menu"
        aria-label="Menu"
        aria-haspopup="dialog"
        onClick={() => modal.current?.showModal()}
      >
        <Menu />
      </button>
      <dialog
        className="au-dialog au-mobile"
        ref={modal}
        aria-label="Site menu"
        onClick={(e) => {
          if ((e.target as Element).closest("a")) modal.current?.close();
        }}
      >
        <button
          aria-label="Close menu"
          className="au-close"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <Links mobile />
        {action}
      </dialog>
    </>
  );
}
export function Watch() {
  const modal = useRef<HTMLDialogElement>(null),
    movie = useRef<HTMLVideoElement>(null);
  return (
    <>
      <button
        className="au-watch"
        aria-haspopup="dialog"
        aria-label="Play Kalob’s 21-second tip on lead response"
        onClick={() => {
          modal.current?.showModal();
          movie.current?.play().catch(() => {});
        }}
      >
        <Play size={18} fill="currentColor" />
      </button>
      <dialog
        className="au-dialog au-movie"
        aria-label="Kalob on lead response"
        ref={modal}
        onClose={() => movie.current?.pause()}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <button
          className="au-close"
          aria-label="Close video"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <video
          playsInline
          controls
          preload="none"
          ref={movie}
          src="/videos/kalob-leads.mp4"
        >
          <track
            kind="captions"
            label="English"
            srcLang="en"
            src="/videos/kalob-leads.vtt"
            default
          />
        </video>
      </dialog>
    </>
  );
}
export function PrintButton() {
  return (
    <button className="au-text" onClick={() => window.print()}>
      Print or save sample as PDF <ArrowUpRight size={17} />
    </button>
  );
}
