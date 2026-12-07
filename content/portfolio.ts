/**
 * Portfolio pieces shown in the floating showcase.
 *
 * ⚠️ PLACEHOLDERS: the six loops in /public/work are abstract motion studies
 * generated in the logo's palette, because no portfolio files were supplied.
 * Replace each `src` / `poster` with a real TRIUN MEDIA piece (muted MP4/H.264,
 * ~6–12 s seamless loop, 480–720 px on the long side, < 1.5 MB) and set
 * `placeholder: false`.
 */
export type Work = {
  id: string;
  /** Short caption under the card, sentence case. */
  label: string;
  src: string;
  poster: string;
  /** width / height of the media */
  aspect: number;
  placeholder: boolean;
};

export const works: Record<string, Work> = {
  web: { id: "web", label: "Web design", src: "/work/web.mp4", poster: "/work/web.jpg", aspect: 16 / 10, placeholder: true },
  brand: { id: "brand", label: "Brand identity", src: "/work/brand.mp4", poster: "/work/brand.jpg", aspect: 1, placeholder: true },
  campaign: { id: "campaign", label: "Campaigns", src: "/work/campaign.mp4", poster: "/work/campaign.jpg", aspect: 4 / 5, placeholder: true },
  film: { id: "film", label: "Video production", src: "/work/film.mp4", poster: "/work/film.jpg", aspect: 16 / 9, placeholder: true },
  social: { id: "social", label: "Social content", src: "/work/social.mp4", poster: "/work/social.jpg", aspect: 9 / 16, placeholder: true },
  motion: { id: "motion", label: "Motion design", src: "/work/motion.mp4", poster: "/work/motion.jpg", aspect: 4 / 5, placeholder: true },
};

/**
 * Where each card sits. x / y are the card centre as % of the stage.
 * w is the card width (any CSS length). `ry` turns the card toward the
 * centre (the curved-wall feel), `rz` is the tilt, `depth` drives parallax
 * and entrance order. `m` = mobile placement; omit it to hide on phones.
 */
export type Slot = {
  work: keyof typeof works;
  x: number; y: number; w: string;
  ry: number; rz: number; depth: number;
  m?: { x: number; y: number; w: string; ry: number; rz: number };
  t?: { x: number; y: number; w: string };
};

export const slots: Slot[] = [
  { work: "web", x: 11, y: 13, w: "clamp(180px, 19vw, 340px)", ry: 26, rz: -7, depth: 1,
    m: { x: 10, y: 9, w: "44vw", ry: 22, rz: -8 }, t: { x: 12, y: 12, w: "26vw" } },
  { work: "brand", x: 25, y: 22, w: "clamp(84px, 7.5vw, 132px)", ry: 14, rz: 5, depth: 0.45,
    t: { x: 30, y: 20, w: "11vw" } },
  { work: "social", x: 5, y: 50, w: "clamp(110px, 10vw, 170px)", ry: 34, rz: 4, depth: 0.8,
    t: { x: 5, y: 50, w: "14vw" } },
  { work: "film", x: 16, y: 85, w: "clamp(200px, 21vw, 360px)", ry: 22, rz: -9, depth: 1.2,
    m: { x: 12, y: 91, w: "48vw", ry: 18, rz: -9 }, t: { x: 15, y: 86, w: "30vw" } },
  { work: "campaign", x: 90, y: 13, w: "clamp(150px, 15vw, 260px)", ry: -28, rz: 7, depth: 1.1,
    m: { x: 90, y: 10, w: "34vw", ry: -22, rz: 8 }, t: { x: 88, y: 14, w: "21vw" } },
  { work: "motion", x: 77, y: 27, w: "clamp(72px, 6.5vw, 116px)", ry: -12, rz: -5, depth: 0.4 },
  { work: "web", x: 95, y: 55, w: "clamp(170px, 17vw, 300px)", ry: -36, rz: -4, depth: 0.9,
    t: { x: 94, y: 54, w: "22vw" } },
  { work: "brand", x: 78, y: 82, w: "clamp(120px, 12vw, 210px)", ry: -20, rz: 9, depth: 1,
    m: { x: 90, y: 92, w: "36vw", ry: -18, rz: 9 }, t: { x: 82, y: 86, w: "18vw" } },
  { work: "motion", x: 50, y: 101, w: "clamp(90px, 8vw, 140px)", ry: 0, rz: 2, depth: 0.6,
    m: { x: 50, y: 103, w: "24vw", ry: 0, rz: 3 } },
];
