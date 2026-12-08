/**
 * One place that decides which wall videos play.
 *
 * - Nothing plays until `arm()` is called (after the entrance).
 * - Only videos in view play, nearest-to-centre first, up to a limit:
 *   8 on fine-pointer devices, 4 on touch. Override with `?maxv=N` to test.
 * - Starts are staggered so decoders don't spin up in the same frame.
 * - Everything pauses while the tab is hidden.
 * - If the browser refuses to play (e.g. iOS Low Power Mode) the poster
 *   simply stays — the card is designed to work as a still.
 */
type Entry = { v: HTMLVideoElement; order: number; visible: boolean };

const entries = new Map<HTMLVideoElement, Entry>();
let io: IntersectionObserver | null = null;
let armed = false;
let armTimer = 0;
let listening = false;

function limit() {
  const q = new URLSearchParams(window.location.search).get("maxv");
  if (q && !Number.isNaN(Number(q))) return Math.max(0, Number(q));
  return window.matchMedia("(pointer: coarse)").matches ? 4 : 8;
}

function reconcile() {
  if (!armed || document.hidden) {
    entries.forEach((e) => !e.v.paused && e.v.pause());
    return;
  }
  const wanted = [...entries.values()]
    .filter((e) => e.visible)
    .sort((a, b) => a.order - b.order)
    .slice(0, limit());

  entries.forEach((e) => {
    if (!wanted.includes(e) && !e.v.paused) e.v.pause();
  });

  let n = 0;
  wanted.forEach((e) => {
    if (!e.v.paused) return;
    const delay = n++ * 120;
    window.setTimeout(() => {
      if (!armed || document.hidden || !e.visible) return;
      if (e.v.preload !== "auto") e.v.preload = "auto";
      e.v.play().catch(() => {});
    }, delay);
  });
}

function ensureObserver() {
  if (io) return io;
  io = new IntersectionObserver(
    (list) => {
      list.forEach((it) => {
        const e = entries.get(it.target as HTMLVideoElement);
        if (e) e.visible = it.isIntersecting;
      });
      reconcile();
    },
    { threshold: 0.2 }
  );
  if (!listening) {
    document.addEventListener("visibilitychange", reconcile);
    listening = true;
  }
  return io;
}

export function register(v: HTMLVideoElement, order: number) {
  v.muted = true; // the property, not just the attribute, is what iOS checks
  entries.set(v, { v, order, visible: false });
  ensureObserver().observe(v);
}

export function unregister(v: HTMLVideoElement) {
  io?.unobserve(v);
  entries.delete(v);
  v.pause();
}

/** Start playback after `ms`. Calling again reschedules. */
export function arm(ms: number) {
  window.clearTimeout(armTimer);
  armTimer = window.setTimeout(() => {
    armed = true;
    reconcile();
  }, ms);
}
