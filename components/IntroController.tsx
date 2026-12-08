"use client";

import { useEffect } from "react";

const LENGTH_MS = 1750;

/**
 * Ends the intro: after it has played, or immediately on any click / key.
 * The overlay is static markup; this only flips `data-intro` to "done",
 * which hides it with CSS and lets the videos start.
 */
export default function IntroController({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") return;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      root.dataset.intro = "done";
      onDone();
      cleanup();
    };

    // The CSS/SMIL clock started at first paint, so subtract time already spent.
    const left = Math.max(0, LENGTH_MS - performance.now());
    const timer = window.setTimeout(finish, left);
    const opts = { once: true } as const;
    window.addEventListener("pointerdown", finish, opts);
    window.addEventListener("keydown", finish, opts);

    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    }
    return cleanup;
  }, [onDone]);

  return null;
}
