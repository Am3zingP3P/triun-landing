"use client";

import { MotionConfig, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { slots } from "@/content/portfolio";
import { arm } from "@/lib/playback";
import FloatingCard from "./FloatingCard";

const VIDEOS_AFTER_GO = 2.2; // s — as the last headline line lands (keeps LCP under 2.5 s)
import Hero from "./Hero";

export default function Stage() {
  const still = !!useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const set = () => setFinePointer(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // One go signal for the whole entrance: once hydrated and the font is
  // ready (capped at 800 ms so a slow font never holds the page), the CSS
  // hero and the framer-motion cards start together.
  const [go, setGo] = useState(false);
  useEffect(() => {
    let done = false;
    const start = () => {
      if (done) return;
      done = true;
      requestAnimationFrame(() => setGo(true));
    };
    document.fonts?.ready.then(start, start);
    const t = window.setTimeout(start, 800);
    return () => window.clearTimeout(t);
  }, []);

  // Videos start after the hero has come to rest. Reduced motion: posters only.
  useEffect(() => {
    if (!go || still) return;
    arm(VIDEOS_AFTER_GO * 1000);
  }, [go, still]);

  // The page's single parallax: pointer position → one soft spring.
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 60, damping: 20, mass: 0.6 });
  const py = useSpring(rawY, { stiffness: 60, damping: 20, mass: 0.6 });

  const onMove = useCallback(
    (e: React.PointerEvent) => {
      if (!finePointer || still || e.pointerType !== "mouse") return;
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    },
    [finePointer, still, rawX, rawY]
  );
  const onLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  // Playback priority: big cards first, then nearest to the centre.
  const order = useMemo(() => {
    const ranked = slots
      .map((s, i) => ({ i, k: -s.depth * 100 + Math.hypot(s.d.x - 50, s.d.y - 50) }))
      .sort((a, b) => a.k - b.k);
    const o: number[] = [];
    ranked.forEach((e, rank) => (o[e.i] = rank));
    return o;
  }, []);

  // Entrance ripples outward from the headline: nearest cards arrive first.
  const enter = useMemo(() => {
    const ranked = slots
      .map((s, i) => ({ i, d: Math.hypot(s.d.x - 50, (s.d.y - 50) * 0.8) }))
      .sort((a, b) => a.d - b.d);
    const o: number[] = [];
    ranked.forEach((e, rank) => (o[e.i] = rank));
    return o;
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <main className="stage" onPointerMove={onMove} onPointerLeave={onLeave}>
      <section className="wall" aria-label="Work in motion">
        {slots.map((slot, i) => (
          <FloatingCard key={i} slot={slot} order={order[i]} enter={enter[i]} px={px} py={py} still={still} go={go} />
        ))}
      </section>
      <Hero go={go} />
    </main>
    </MotionConfig>
  );
}
