"use client";

import { useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { slots } from "@/content/portfolio";
import { arm } from "@/lib/playback";
import FloatingCard from "./FloatingCard";
import Hero from "./Hero";
import IntroController from "./IntroController";

const startNow = () => arm(0);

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

  // Videos start once the iris has opened (or almost at once if it was skipped).
  // Reduced motion: posters only.
  useEffect(() => {
    if (still) return;
    const playing = document.documentElement.dataset.intro === "play";
    arm(playing ? 1700 : 250);
  }, [still]);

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

  return (
    <main className="stage" onPointerMove={onMove} onPointerLeave={onLeave}>
      <section className="wall" aria-label="Work in motion">
        {slots.map((slot, i) => (
          <FloatingCard key={i} slot={slot} order={order[i]} px={px} py={py} />
        ))}
      </section>
      <Hero />
      <IntroController onDone={startNow} />
    </main>
  );
}
