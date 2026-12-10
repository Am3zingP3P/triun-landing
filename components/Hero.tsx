"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;
const IRIS = [0.7, 0, 0.2, 1] as const;

export const INSTAGRAM_URL = "https://www.instagram.com/triun.media/";

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.3" cy="6.7" r="1.15" fill="currentColor" />
    </svg>
  );
}

const LINES = ["The agency", "behind your", "favorite"];
const SLICE = [0.7, 0, 0.2, 1] as const;
const INSTANT = { default: { duration: 0 }, opacity: { duration: 0.6, delay: 0.1 } };

/**
 * A line assembled from three horizontal strips of film: top and bottom slide
 * in from the left, the middle from the right, then they lock into one line.
 * Once settled the strips are swapped for the plain text so no seam remains.
 */
function Sliced({ text, delay, still, bright }: { text: string; delay: number; still: boolean; bright?: boolean }) {
  const end = delay + 0.1 + 0.8;
  return (
    <span className={bright ? "sliced is-bright" : "sliced"}>
      <motion.span
        className="sliced-whole"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={still ? INSTANT : { duration: 0, delay: end }}
      >
        {text}
      </motion.span>
      <motion.span
        className="sliced-parts"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0, delay: still ? 0 : end }}
      >
        {[0, 1, 2].map((k) => (
          <motion.span
            key={k}
            className={`slice slice-${k}`}
            initial={{ x: k === 1 ? "0.2em" : "-0.2em", opacity: 0 }}
            animate={{ x: "0em", opacity: 1 }}
            transition={
              still
                ? INSTANT
                : { duration: 0.8, delay: delay + k * 0.05, ease: SLICE, opacity: { duration: 0.18, delay: delay + k * 0.05 } }
            }
          >
            {text}
          </motion.span>
        ))}
      </motion.span>
    </span>
  );
}

const PAINT_OUTLINE_AT = 1.55;
const STILL_SRC = "/work/word-paint-still.jpg";
const VIDEO_SRC = "/work/word-paint.mp4";

/**
 * The last word is painted with TRIUN's own work: a thin silver outline draws
 * in letter by letter, then a brush-edged wipe fills the letters with a loop
 * of real footage seen through them (a black plate with white letters,
 * multiplied over the footage). Phones and reduced motion get a slowly
 * drifting still instead of a fifth video.
 */
function Paint({ word, still }: { word: string; still: boolean }) {
  const [video, setVideo] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (still) return;
    const mq = window.matchMedia("(min-width: 640px) and (pointer: fine)");
    const sync = () => setVideo(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [still]);

  useEffect(() => {
    const v = ref.current;
    if (!video || !v) return;
    const onVis = () => (document.hidden ? v.pause() : v.play().catch(() => {}));
    v.play().catch(() => {});
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [video]);

  const letters = Array.from(word);
  return (
    <span className="paint">
      <span className="paint-ghost">{word}</span>
      <span className="paint-fill">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="paint-media paint-drift" src={STILL_SRC} alt="" width={1920} height={160} />
        {video && (
          <video
            ref={ref}
            className={playing ? "paint-media is-playing" : "paint-media"}
            src={VIDEO_SRC}
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => setPlaying(true)}
          />
        )}
        <span className="paint-knock">{word}</span>
      </span>
      <span className="paint-line">
        {letters.map((ch, i) => (
          <motion.span
            key={i}
            initial={{ clipPath: "inset(-10% 100% -10% 0%)", opacity: 0 }}
            animate={{ clipPath: "inset(-10% 0% -10% 0%)", opacity: 1 }}
            transition={
              still
                ? INSTANT
                : {
                    duration: 0.3,
                    delay: PAINT_OUTLINE_AT + i * 0.035,
                    ease: SLICE,
                    opacity: { duration: 0.1, delay: PAINT_OUTLINE_AT + i * 0.035 },
                  }
            }
          >
            {ch}
          </motion.span>
        ))}
      </span>
    </span>
  );
}

/**
 * The page's one orchestrated moment: the mark spins open like the aperture
 * it is drawn from, then the words and the button rise in, one after another.
 */
export default function Hero({ still }: { still: boolean }) {
  // Initial states are identical for everyone (the server can't know the
  // motion preference); reduced motion only swaps the transition so every
  // transform lands instantly and nothing but opacity fades.
  const instant = { default: { duration: 0 }, opacity: { duration: 0.6, delay: 0.1 } };
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: still ? instant : { duration: 1.1, delay, ease: EASE },
  });

  return (
    <section className="hero">
      <motion.div
        className="mark"
        initial={{ clipPath: "circle(0% at 50% 42%)", rotate: -32, scale: 0.9, opacity: 0 }}
        animate={{ clipPath: "circle(78% at 50% 42%)", rotate: 0, scale: 1, opacity: 1 }}
        transition={
          still
            ? instant
            : { duration: 1.7, delay: 0.15, ease: IRIS, opacity: { duration: 0.4, delay: 0.15 } }
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/triun-mark.webp" alt="TRIUN MEDIA logo" width={480} height={406} fetchPriority="high" />
      </motion.div>

      <motion.p className="wordmark" {...rise(0.75)}>
        TRIUN MEDIA
      </motion.p>

      <h1 className="headline" aria-label="The agency behind your favorite small business.">
        {LINES.map((text, i) => (
          <span className="line" key={text} aria-hidden="true">
            <Sliced text={text} delay={0.95 + i * 0.15} still={still} />
          </span>
        ))}
        <span className="line" aria-hidden="true">
          <span className="line-inner">
            <Sliced text="small" delay={1.4} still={still} bright />{" "}
            <Paint word="business." still={still} />
          </span>
        </span>
      </h1>

      <motion.p className="lede" {...rise(2.0)}>
        TRIUN MEDIA is preparing its next chapter. Watch it take shape on Instagram.
      </motion.p>

      <motion.a
        className="ig"
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="TRIUN MEDIA on Instagram, @triun.media (opens in a new tab)"
        {...rise(2.2)}
      >
        <InstagramGlyph />
        <span className="ig-roll" aria-hidden="true">
          <span className="ig-a">@triun.media</span>
          <span className="ig-b">Instagram</span>
        </span>
      </motion.a>
    </section>
  );
}
