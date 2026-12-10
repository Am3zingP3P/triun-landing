"use client";

import { motion } from "framer-motion";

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
        {["The agency", "behind your", "favorite", "small business."].map((line, i) => (
          <span className="line" key={line} aria-hidden="true">
            <motion.span
              initial={{ y: "108%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={
                still
                  ? instant
                  : {
                      duration: 1.25,
                      delay: 0.95 + i * 0.13,
                      ease: EASE,
                      opacity: { duration: 0.2, delay: 0.95 + i * 0.13 },
                    }
              }
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h1>

      <motion.p className="lede" {...rise(1.45)}>
        TRIUN MEDIA is preparing its next chapter. Watch it take shape on Instagram.
      </motion.p>

      <motion.a
        className="ig"
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="TRIUN MEDIA on Instagram, @triun.media (opens in a new tab)"
        {...rise(1.65)}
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
