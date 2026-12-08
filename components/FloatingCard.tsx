"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import type { CSSProperties } from "react";
import { works, type Slot } from "@/content/portfolio";
import WorkVideo from "./WorkVideo";

type Props = {
  slot: Slot;
  /** playback priority: lower plays first when the device limits videos */
  order: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
};

export default function FloatingCard({ slot, order, px, py }: Props) {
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
      <motion.figure className="card" style={{ x, y }}>
        <div className="frame">
          <WorkVideo work={work} order={order} />
        </div>
        {slot.caption && <figcaption>{work.label}</figcaption>}
      </motion.figure>
    </div>
  );
}
