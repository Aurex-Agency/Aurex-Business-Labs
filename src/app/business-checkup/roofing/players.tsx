"use client";

import { watch } from "@/lib/roofing/watch";
import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import Image from "next/image";
import { track } from "@/lib/analytics";
import styles from "./roofing.module.css";

const base = "/videos/roofing/";

function PlayIcon() {
  return (
    <span className={styles.play}>
      <Play fill="currentColor" aria-hidden="true" />
    </span>
  );
}

export function Walkthrough({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState(false);
  const viewed = useRef(false);
  useEffect(() => {
    if (ref.current) return watch(ref.current);
  }, []);
  return (
    <div className={styles.player}>
      <video
        ref={ref}
        playsInline
        width={1280}
        height={720}
        controls={started}
        tabIndex={started ? 0 : -1}
        aria-hidden={!started}
        preload="none"
        aria-label="Kalob Adair explains the roofing Business Checkup"
        poster={base + "checkup.webp"}
        src={src}
        onPlay={() => {
          setStarted(true);
          if (!viewed.current) {
            track("checkup_video_play", { page: "roofing" });
            viewed.current = true;
          }
        }}
        onError={() => setError(true)}
      >
        <track
          kind="captions"
          src={base + "checkup.vtt"}
          label="English"
          srcLang="en"
        />
      </video>
      {error ? (
        <a className={styles.failure} href={src}>
          Open Kalob’s video
        </a>
      ) : (
        !started && (
          <>
            <noscript>
              <style>{".roof-play {display:none!important}"}</style>
              <video
                controls
                playsInline
                preload="none"
                aria-label="Kalob Adair explains the roofing Business Checkup"
                poster={base + "checkup.webp"}
                src={src}
              >
                <track
                  kind="captions"
                  src={base + "checkup.vtt"}
                  label="English"
                  srcLang="en"
                />
              </video>
            </noscript>
            <button
              type="button"
              className={styles.start + " roof-play"}
              aria-label="Play the Business Checkup video, 3 minutes 53 seconds"
              onClick={() => {
                const movie = ref.current;
                if (!movie) return;
                // Keep play() inside the tap so iOS allows inline audio.
                setStarted(true);
                movie.play().catch(() => {
                  // Native controls let the viewer retry if playback is blocked.
                });
                requestAnimationFrame(() =>
                  movie.focus({ preventScroll: true }),
                );
              }}
            >
              <PlayIcon />
              <span className={styles.byline}>
                Kalob Adair<small>Owner, Aurex Business Labs</small>
              </span>
              <span className={styles.time}>3:53</span>
            </button>
          </>
        )
      )}
    </div>
  );
}

type InterviewProps = { clip: string; company: string; duration: string };
export function Interview({ clip, company, duration }: InterviewProps) {
  const modal = useRef<HTMLDialogElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const prefix = base + clip;
  const [error, setError] = useState(false);
  return (
    <>
      <a
        className={styles.story}
        href={prefix + ".mp4"}
        aria-label={"Watch " + company + " testimonial, " + duration}
        aria-haspopup="dialog"
        onClick={(e) => {
          if (
            e.ctrlKey ||
            e.metaKey ||
            e.altKey ||
            e.shiftKey ||
            !modal.current?.showModal
          )
            return;
          e.preventDefault();
          document.querySelectorAll("video").forEach((v) => v.pause());
          modal.current.showModal();
          ref.current?.play().catch(() => {
            /* Native controls remain available. */
          });
        }}
      >
        <Image
          unoptimized
          src={prefix + ".webp"}
          width={960}
          height={540}
          alt=""
        />
        <PlayIcon />
        <span className={styles.time}>{duration}</span>
      </a>
      <dialog
        className={styles.dialog}
        ref={modal}
        aria-label={company + " testimonial"}
        onClose={() => ref.current?.pause()}
        onClick={(event) => {
          if (event.target === event.currentTarget) modal.current?.close();
        }}
      >
        <div>
          <span>{company}</span>
          <button
            type="button"
            onClick={() => modal.current?.close()}
            aria-label="Close video"
          >
            <X />
          </button>
        </div>
        <video
          controls
          playsInline
          ref={ref}
          src={prefix + ".mp4"}
          preload="none"
          poster={prefix + ".webp"}
          aria-label={company + " on working with Kalob"}
          onPlay={() => track("testimonial_play", { clip })}
          onError={() => setError(true)}
        >
          <track
            kind="captions"
            src={prefix + ".vtt"}
            label="English"
            srcLang="en"
            default={clip === "roof"}
          />
        </video>
        {error && <a href={prefix + ".mp4"}>Open the video directly</a>}
      </dialog>
    </>
  );
}
