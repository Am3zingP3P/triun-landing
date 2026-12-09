"use client";

import { useEffect, useRef } from "react";
import type { Work } from "@/content/portfolio";
import { register, unregister } from "@/lib/playback";

/** A silent loop whose playback is owned by lib/playback. */
/**
 * `lazyPoster`: the card is hidden on phones, so its poster is not in the HTML;
 * it is set here only when the card is actually displayed (saves a download on phones).
 */
export default function WorkVideo({ work, order, lazyPoster = false }: { work: Work; order: number; lazyPoster?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    register(v, order);
    let mq: MediaQueryList | null = null;
    const syncPoster = () => {
      const slot = v.closest(".slot");
      const shown = !slot || getComputedStyle(slot).display !== "none";
      if (shown && !v.getAttribute("poster")) v.setAttribute("poster", work.poster);
    };
    if (lazyPoster) {
      syncPoster();
      mq = window.matchMedia("(max-width: 639px)");
      mq.addEventListener("change", syncPoster);
    }
    return () => {
      mq?.removeEventListener("change", syncPoster);
      unregister(v);
    };
  }, [order, lazyPoster, work.poster]);

  return (
    <video
      ref={ref}
      src={work.src}
      poster={lazyPoster ? undefined : work.poster}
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
