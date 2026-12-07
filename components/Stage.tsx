"use client";

import { MotionConfig, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { slots } from "@/content/portfolio";
import FloatingCard from "./FloatingCard";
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

  // Pointer position normalised to -1…1, eased with a soft spring.
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 38, damping: 16, mass: 0.7 });
  const py = useSpring(rawY, { stiffness: 38, damping: 16, mass: 0.7 });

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

  // Entrance ripples outward from the headline: nearest cards arrive first.
  const order = useMemo(() => {
    const dist = slots.map((s, i) => ({ i, d: Math.hypot(s.x - 50, (s.y - 50) * 0.8) }));
    dist.sort((a, b) => a.d - b.d);
    const o: number[] = [];
    dist.forEach((e, rank) => (o[e.i] = rank));
    return o;
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <main className="stage" onPointerMove={onMove} onPointerLeave={onLeave}>
        <div className="atmos" aria-hidden="true" />
        <section className="wall" aria-label="Work in motion">
          {slots.map((slot, i) => (
            <FloatingCard key={i} slot={slot} index={i} order={order[i]} px={px} py={py} still={still} />
          ))}
        </section>
        <Hero still={still} />
        <div className="grain" aria-hidden="true" />
      </main>
    </MotionConfig>
  );
}
