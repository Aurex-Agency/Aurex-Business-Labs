"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Play, X } from "lucide-react";
import { chapters } from "@/content/checkup";

export function ReportMenu() {
  const [current, setCurrent] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = chapters.map(([id]) => document.getElementById(id));
    const update = () => {
      let active = 0;
      sections.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= 125) active = i;
      });
      setCurrent(active);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <nav
      aria-label="Sample report"
      className="report-menu"
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setExpanded(false);
      }}
    >
      <div className="r-label">Report contents</div>
      <button
        ref={toggle}
        aria-expanded={expanded}
        aria-controls="report-links"
        onClick={() => setExpanded(!expanded)}
      >
        <span>0{current + 1} / 09</span>
        {chapters[current][1]}
        <ChevronDown size={18} />
      </button>
      <div id="report-links" data-expanded={expanded}>
        {chapters.map(([id, label], i) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={current === i ? "location" : undefined}
            onClick={() => setExpanded(false)}
          >
            <span aria-hidden="true">0{i + 1}</span>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function SampleVideo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  return (
    <>
      <button
        className="report-play"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          player.current?.play().catch(() => {});
        }}
      >
        <Play size={16} fill="currentColor" /> Watch overview <span>0:56</span>
      </button>
      <dialog
        className="au-dialog report-video"
        ref={dialog}
        aria-label="Sample report walkthrough"
        onClose={() => player.current?.pause()}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <header>
            Silent sample · On-screen text
            <button
              aria-label="Close overview"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </header>
          <video
            controls
            playsInline
            ref={player}
            preload="none"
            src="/videos/checkup-example.mp4"
            aria-label="Cedar Bend findings. The full text is in the report."
          />
          <p>
            Buyers receive a personal video from Kalob. This silent preview
            highlights the fictional report below.
          </p>
        </div>
      </dialog>
    </>
  );
}

const inputs = [
  "New inquiries",
  "Inspections booked",
  "Inspections completed",
  "Estimates sent",
  "Jobs signed",
  "Signed value ($)",
];

// Each step is a subset of the previous step for this repair example.
export function SalesWorksheet() {
  const [fields, setFields] = useState<string[]>(inputs.map(() => ""));
  const values = fields.map((v) => (v.trim() === "" ? null : Number(v)));
  const errors = values.map((n, i) => {
    if (n === null) return "";
    const money = i === 5;
    if (
      !Number.isFinite(n) ||
      n < 0 ||
      n > Number.MAX_SAFE_INTEGER ||
      !(money ? /^\d+(\.\d{1,2})?$/ : /^\d+$/).test(fields[i].trim())
    )
      return money
        ? "Enter a nonnegative dollar amount."
        : "Use a whole number, zero or higher.";
    if (money)
      return n > 0 && values[4] === 0
        ? "Signed value requires a signed job."
        : "";
    return values
      .slice(0, i)
      .some((previous) => previous !== null && previous < n)
      ? "Check earlier counts. Use the same group of inquiries."
      : "";
  });
  const valid = !errors.some(Boolean);
  const gaps = [
    "Inquiries without a booking",
    "Bookings without a completed inspection",
    "Inspections without an estimate",
    "Estimates without a signature",
  ].flatMap((label, index) => {
    const from = values[index];
    const to = values[index + 1];
    return valid && from !== null && to !== null
      ? [{ label, count: from - to }]
      : [];
  });
  const ratio = (i: number, j: number) => {
    const n = values[i],
      d = values[j];
    if (!valid || n === null || !d) return "N/A";
    return i === 5
      ? (n / d).toLocaleString("en-US", { style: "currency", currency: "USD" })
      : (n / d).toLocaleString("en-US", {
          style: "percent",
          maximumFractionDigits: 1,
        });
  };
  return (
    <div className="r-calc">
      <div className="r-fields">
        {inputs.map((label, i) => (
          <label key={label}>
            {label}
            <input
              type="text"
              autoComplete="off"
              inputMode={i === 5 ? "decimal" : "numeric"}
              value={fields[i]}
              aria-invalid={!!errors[i]}
              aria-describedby={errors[i] ? "err-" + i : undefined}
              onChange={(e) =>
                setFields(fields.map((f, j) => (i === j ? e.target.value : f)))
              }
            />
            {errors[i] && <span id={"err-" + i}>{errors[i]}</span>}
          </label>
        ))}
      </div>
      <dl aria-live="polite">
        {[
          ["Booking rate", ratio(1, 0)],
          ["Visit attendance", ratio(2, 1)],
          ["Estimate close rate", ratio(4, 3)],
          ["Lead close rate", ratio(4, 0)],
          ["Average job value", ratio(5, 4)],
        ].map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {gaps.length > 0 && (
        <div className="r-note r-screen" role="status">
          <strong>Which records should I pull?</strong>
          {gaps.map(({ label, count }) => (
            <div key={label}>
              {label} · <b>{count}</b>
            </div>
          ))}
          <p>
            Separate scheduled work and open decisions from declined jobs. Check
            the last contact and next promised update on each open record.
          </p>
        </div>
      )}
      <button onClick={() => setFields(inputs.map(() => ""))}>
        Clear numbers
      </button>
    </div>
  );
}
