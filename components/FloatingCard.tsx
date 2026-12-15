"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import type { CSSProperties } from "react";
import { works, type Slot } from "@/content/portfolio";
import WorkVideo from "./WorkVideo";

const EASE = [0.16, 1, 0.3, 1] as const;
export const CARDS_START = 1.15; // s — cards arrive after the mark has opened

type Props = {
  slot: Slot;
  /** playback priority: lower plays first when the device limits videos */
  order: number;
  /** position in the centre-out entrance ripple */
  enter: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
  still: boolean;
  go: boolean;
};

export default function FloatingCard({ slot, order, enter, px, py, still, go }: Props) {
  const work = works[slot.work];

  // Pointer parallax (desktop only — px/py stay 0 elsewhere).
  const x = useTransform(px, (v) => v * slot.depth * -18);
  const y = useTransform(py, (v) => v * slot.depth * -12);

  const t = slot.t ?? slot.d;
  const m = slot.m ?? slot.d;

  const vars = {
    "--dx": slot.d.x, "--dy": slot.d.y, "--dw": slot.d.w,
    "--tx": t.x, "--ty": t.y, "--tw": t.w,
    "--mx": m.x, "--my": m.y, "--mw": m.w,
    "--rz": `${slot.rz}deg`,
    "--ar": `${work.aspect}`,
    zIndex: Math.round(slot.depth * 10),
  } as CSSProperties;

  return (
    <div
      className="slot"
      style={vars}
      data-t={slot.t ? "1" : "0"}
      data-m={slot.m ? "1" : "0"}
      data-band={slot.m?.band}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.78, y: 36 }}
        animate={go ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.78, y: 36 }}
        transition={
          still
            ? { default: { duration: 0 }, opacity: { duration: 0.6, delay: 0.2 } }
            : { delay: CARDS_START + enter * 0.09, duration: 1.5, ease: EASE }
        }
      >
        <motion.figure className="card" style={{ x, y }}>
          <div className="frame">
            <WorkVideo work={work} order={order} lazyPoster={!slot.m} />
          </div>
          {slot.caption && <figcaption>{work.label}</figcaption>}
        </motion.figure>
      </motion.div>
    </div>
  );
}
