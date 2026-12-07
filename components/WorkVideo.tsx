"use client";

import { useEffect, useRef } from "react";
import type { Work } from "@/content/portfolio";

type Props = {
  work: Work;
  /** seconds to wait before loading/playing (lets the entrance finish first) */
  startDelay: number;
  /** reduced motion: show the poster frame only */
  still: boolean;
};

/**
 * Silent, looping, inline video that only plays while on screen and while
 * the tab is visible. Nothing is downloaded until `startDelay` has passed.
 * If autoplay is refused (e.g. iOS Low Power Mode) the poster stays visible.
 */
export default function WorkVideo({ work, startDelay, still }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || still) return;
    v.muted = true; // property must be set for iOS autoplay; the attribute alone is not hydrated

    let visible = false;
    let armed = false;

    const sync = () => {
      if (armed && visible && !document.hidden) {
        if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    };

    const timer = window.setTimeout(() => {
      armed = true;
      if (v.preload !== "auto") {
        v.preload = "auto";
        v.load();
      }
      sync();
    }, startDelay * 1000);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.05 }
    );
    io.observe(v);
    document.addEventListener("visibilitychange", sync);

    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      v.pause();
    };
  }, [startDelay, still]);

  return (
    <video
      ref={ref}
      src={work.src}
      poster={work.poster}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
