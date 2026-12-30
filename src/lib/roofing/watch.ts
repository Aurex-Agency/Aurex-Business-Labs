import { fathomSiteId, metaPixelId } from "@/lib/analytics";

const key = "abl.roofing.v1";
const inactive = 30 * 60 * 1000;
function disabled() {
  return (
    process.env.NEXT_PUBLIC_ROOFING_ANALYTICS !== "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl ||
    navigator.doNotTrack === "1" ||
    /bot\b|crawler|spider|preview|facebookexternalhit/i.test(
      navigator.userAgent,
    )
  );
}

function fresh() {
  const params = new URLSearchParams(location.search);
  const tag = (name: string) => {
    const val = params.get("utm_" + name) || "";
    return /^\d{12,22}$/.test(val) ? val : "";
  };
  const src = (params.get("utm_source") || "").toLowerCase();
  const source = /^(fb|ig|an|msg|facebook|instagram|meta|google)$/.test(src)
    ? src
    : params.has("fbclid")
      ? "meta"
      : "other";
  return {
    id: Date.now() + "." + crypto.randomUUID(),
    seq: 0,
    ad: tag("content"),
    campaign: tag("campaign"),
    adset: tag("term"),
    source,
    device: /ipad|tablet/i.test(navigator.userAgent)
      ? "tablet"
      : /mobile|android/i.test(navigator.userAgent)
        ? "phone"
        : "desktop",
    plays: 0,
    pauses: 0,
    seeks: 0,
    replays: 0,
    seconds: 0,
    last: 0,
    coverage: "0".repeat(233),
    checkout: false,
    ended: false,
  };
}
type Snapshot = ReturnType<typeof fresh>;
function read(): Snapshot {
  const next = fresh();
  try {
    const prior = JSON.parse(
      sessionStorage.getItem(key) || "null",
    ) as Snapshot | null;
    if (
      prior &&
      /^\d{13}\.[a-f0-9-]{36}$/.test(prior.id) &&
      prior.seq > Date.now() - inactive &&
      prior.seq <= Date.now() + 5000 &&
      prior.ad === next.ad &&
      prior.source === next.source &&
      prior.campaign === next.campaign &&
      prior.adset === next.adset &&
      /^[01]{233}$/.test(prior.coverage)
    )
      return prior;
  } catch {}
  return next;
}

function signal(stage: string, meta = false) {
  const name = "RoofVSL" + stage;
  try {
    if (meta && metaPixelId) window.fbq?.("trackCustom", name);
  } catch {}
  try {
    if (fathomSiteId)
      (
        window as Window & { fathom?: { trackEvent: (name: string) => void } }
      ).fathom?.trackEvent(name);
  } catch {}
}
let checkout: (() => string | undefined) | undefined;
export function checkoutVisit() {
  try {
    if (!disabled()) return checkout?.();
  } catch {}
}

export function watch(video: HTMLVideoElement) {
  if (disabled() || !crypto.randomUUID) return;
  let s = read(),
    bits = s.coverage.split(""),
    unique = bits.filter((b) => b === "1").length;
  let previous: number | null = null,
    lastSent = 0,
    lastAction = Date.now(),
    playing = false;
  function resetIfIdle() {
    if (Date.now() - lastAction > inactive) {
      s = fresh();
      bits = s.coverage.split("");
      unique = 0;
      previous = null;
    }
    lastAction = Date.now();
  }
  function flush() {
    if (disabled() || Date.now() - lastAction > inactive) return;
    s.seq = Math.max(Date.now(), s.seq + 1);
    s.coverage = bits.join("");
    const body = JSON.stringify(s);
    try {
      sessionStorage.setItem(key, body);
    } catch {}
    lastSent = Date.now();
    void fetch("/api/roofing-watch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      referrerPolicy: "no-referrer",
    }).catch(() => {});
  }
  function sample() {
    if (!playing || video.seeking) return;
    const now = video.currentTime;
    const start = previous;
    previous = now;
    if (
      start === null ||
      now <= start ||
      now - start > 4 * Math.max(1, video.playbackRate)
    )
      return;
    resetIfIdle();
    s.seconds += (now - start) / Math.max(0.0625, video.playbackRate);
    s.last = Math.min(now, 233);
    const before = unique;
    // A second counts once when playback crosses its midpoint, even on replay.
    for (let i = Math.ceil(start - 0.5); i < now - 0.5 && i < 233; i++) {
      if (bits[i] === "0") {
        bits[i] = "1";
        unique++;
      }
    }
    for (const p of [25, 50, 75, 95]) {
      if (before * 100 < 233 * p && unique * 100 >= 233 * p)
        signal(String(p), true);
    }
    if (Date.now() - lastSent >= 10000) flush();
  }
  const events: Record<string, () => void> = {
    playing() {
      resetIfIdle();
      if (!playing) {
        if (!s.plays) signal("Start");
        else if (video.currentTime < 1 && s.last > 2) s.replays++;
        s.plays++;
        playing = true;
        previous = video.currentTime;
        flush();
      }
    },
    timeupdate: sample,
    seeking() {
      previous = null;
      if (video.paused && video.currentTime === 0) return;
      resetIfIdle();
      s.seeks++;
    },
    seeked() {
      previous = playing ? video.currentTime : null;
    },
    pause() {
      if (!playing) return;
      sample();
      playing = false;
      previous = null;
      if (!video.ended) s.pauses++;
      flush();
    },
    ended() {
      if (!s.ended && unique >= 222) {
        s.ended = true;
        signal("Complete", true);
      }
      playing = false;
      previous = null;
      flush();
    },
  };
  const begin = () => {
    resetIfIdle();
    sample();
    if (!s.checkout) signal("Checkout");
    s.checkout = true;
    flush();
    return s.id;
  };
  checkout = begin;
  function hide() {
    if (document.hidden) {
      sample();
      flush();
    }
  }
  for (const [name, fn] of Object.entries(events))
    video.addEventListener(name, fn);
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pagehide", flush);
  flush();
  if (!video.paused) events.playing();
  return () => {
    if (checkout === begin) checkout = undefined;
    for (const [name, fn] of Object.entries(events))
      video.removeEventListener(name, fn);
    document.removeEventListener("visibilitychange", hide);
    window.removeEventListener("pagehide", flush);
    flush();
  };
}
