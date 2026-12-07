"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import type { CSSProperties } from "react";
import { works, type Slot } from "@/content/portfolio";
import WorkVideo from "./WorkVideo";

type Props = {
  slot: Slot;
  index: number;
  /** order in the centre-out entrance ripple */
  order: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
  still: boolean;
};

const EASE = [0.16, 1, 0.3, 1] as const;
export const CARDS_START = 1.15; // s — cards begin after the logo has opened

export default function FloatingCard({ slot, index, order, px, py, still }: Props) {
  const work = works[slot.work];

  // Parallax: nearer cards (higher depth) drift further against the pointer.
  const x = useTransform(px, (v) => v * slot.depth * -22);
  const y = useTransform(py, (v) => v * slot.depth * -14);

  const delay = CARDS_START + order * 0.09;

  const vars = {
    "--x": `${slot.x}%`,
    "--y": `${slot.y}%`,
    "--w": slot.w,
    "--ry": `${slot.ry}deg`,
    "--rz": `${slot.rz}deg`,
    "--tx": `${slot.t?.x ?? slot.x}%`,
    "--ty": `${slot.t?.y ?? slot.y}%`,
    "--tw": slot.t?.w ?? slot.w,
    "--mx": `${slot.m?.x ?? slot.x}%`,
    "--my": `${slot.m?.y ?? slot.y}%`,
    "--mw": slot.m?.w ?? slot.w,
    "--mry": `${slot.m?.ry ?? slot.ry}deg`,
    "--mrz": `${slot.m?.rz ?? slot.rz}deg`,
    "--ar": `${work.aspect}`,
    zIndex: Math.round(slot.depth * 10),
  } as CSSProperties;

  // Each card breathes on its own period so the wall never moves in unison.
  const period = 7 + (index % 4) * 1.35;
  const amp = 6 + slot.depth * 6;

  return (
    <div
      className="slot"
      style={vars}
      data-m={slot.m ? "1" : "0"}
      data-t={slot.t ? "1" : "0"}
      data-side={slot.x < 45 ? "l" : slot.x > 55 ? "r" : "c"}
    >
      <motion.div className="slot-parallax" style={still ? undefined : { x, y }}>
        <motion.div
          className="slot-enter"
          initial={{ opacity: 0, scale: 0.78, y: 36 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={
            still
              ? { default: { duration: 0 }, opacity: { duration: 0.6, delay: 0.2 } }
              : { delay, duration: 1.5, ease: EASE }
          }
        >
          <motion.div
            className="slot-float"
            animate={still ? { y: 0, rotate: 0 } : { y: [0, -amp, 0], rotate: [0, index % 2 ? 0.8 : -0.8, 0] }}
            transition={
              still
                ? { duration: 0 }
                : { duration: period, repeat: Infinity, ease: "easeInOut", delay: index * 0.41 }
            }
          >
            <div className="tilt">
              <motion.figure
                className="card"
                whileHover={still ? undefined : { scale: 1.045 }}
                transition={{ type: "spring", stiffness: 220, damping: 24 }}
              >
                <div className="frame">
                  <WorkVideo work={work} startDelay={delay + 0.4} still={still} />
                </div>
                <figcaption>{work.label}</figcaption>
              </motion.figure>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
