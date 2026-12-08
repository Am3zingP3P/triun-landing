"use client";

import { useEffect, useRef } from "react";
import type { Work } from "@/content/portfolio";
import { register, unregister } from "@/lib/playback";

/** A silent loop whose playback is owned by lib/playback. */
export default function WorkVideo({ work, order }: { work: Work; order: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    register(v, order);
    return () => unregister(v);
  }, [order]);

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
