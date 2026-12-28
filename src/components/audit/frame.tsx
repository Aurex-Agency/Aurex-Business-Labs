import Link from "next/link";
import Image from "next/image";
import { Navigation } from "./controls";
import { engine, audit, checkupLabel } from "@/content/audit";
export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="au-brand" aria-label="Aurex Business Labs home">
      <Image
        src={light ? "/brand/ivory.svg" : "/brand/aurex.svg"}
        width={150}
        height={52}
        alt=""
        unoptimized
      />
    </Link>
  );
}
export function Header() {
  return (
    <header className="au-header">
      <div className="au-wrap">
        <Brand light />
        <Navigation />
        <noscript>
          <style>{".au-menu,.au-watch,.au-report button{display:none}"}</style>
          <a href="#site-links">Links</a>
        </noscript>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer id="site-links" className="au-footer">
      <div className="au-wrap">
        <div className="au-foot-top">
          <Brand light />
          <nav aria-label="Company">
            <Link href="/about">Meet Kalob</Link>
            <Link href="/results/roofing-revenue-system">
              Roofing case study
            </Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <nav aria-label="Services">
            <Link href={audit.path}>{checkupLabel}</Link>
            <Link href={audit.path + "/sample"}>Sample report</Link>
            <Link href={engine.path}>{engine.name}</Link>
            <Link href={audit.path + "/intake"}>Buyer intake</Link>
          </nav>
          <nav aria-label="Learn">
            <Link href="/resources">Aurex Field Notes</Link>
            <Link href="/insights">Insights</Link>
            <Link href="/start-here">Contractor guides</Link>
            <Link href="/results">Results</Link>
          </nav>
        </div>
        <div className="au-legal">
          <span>© {new Date().getFullYear()} Aurex Business Labs</span>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/results-disclaimer">Results disclaimer</Link>
        </div>
      </div>
    </footer>
  );
}
