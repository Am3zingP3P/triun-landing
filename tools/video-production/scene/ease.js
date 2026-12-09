// CSS-compatible cubic-bezier easing (Newton steps, bisection fallback) + helpers.
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (u) => ((ax * u + bx) * u + cx) * u;
  const Y = (u) => ((ay * u + by) * u + cy) * u;
  const dX = (u) => (3 * ax * u + 2 * bx) * u + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 8; i++) {
      const e = X(u) - x;
      if (Math.abs(e) < 1e-7) return Y(u);
      const d = dX(u);
      if (Math.abs(d) < 1e-6) break;
      u -= e / d;
    }
    let lo = 0, hi = 1; u = x;
    for (let i = 0; i < 40; i++) {
      const v = X(u);
      if (Math.abs(v - x) < 1e-7) break;
      if (v < x) lo = u; else hi = u;
      u = (lo + hi) / 2;
    }
    return Y(u);
  };
}

export const E = {
  inCubic: cubicBezier(0.55, 0.055, 0.675, 0.19),
  inOutCubic: cubicBezier(0.645, 0.045, 0.355, 1),
  inOutQuart: cubicBezier(0.77, 0, 0.175, 1),
  outCubic: cubicBezier(0.215, 0.61, 0.355, 1),
  outQuart: cubicBezier(0.165, 0.84, 0.44, 1),
  outExpo: cubicBezier(0.19, 1, 0.22, 1),
};

export const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const lerp = (a, b, p) => a + (b - a) * p;
export const logLerp = (a, b, p) => a * Math.pow(b / a, p);
