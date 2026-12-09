/**
 * Portfolio pieces shown on the floating wall.
 *
 * Every card plays real TRIUN MEDIA work as a silent, seamless loop.
 * To swap a piece: muted MP4/H.264, 6–12 s, ~1.5–2× the card's on-screen width,
 * no audio track, poster = first frame. Recipes: tools/web-loops, tools/reels,
 * tools/video-production.
 */
export type Work = {
  id: string;
  /** Caption under the card, sentence case. */
  label: string;
  src: string;
  poster: string;
  /** width / height of the media */
  aspect: number;
  placeholder: boolean;
};

export const works = {
  // Real work: Natursense (natursense.rs) and Flex-ROTOR (flex-rotor.rs), captured
  // frame by frame from the sites themselves — see README "Web design loops".
  web: { id: "web", label: "Web design", src: "/work/web-natursense.mp4", poster: "/work/web-natursense.jpg", aspect: 16 / 10, placeholder: false },
  web2: { id: "web2", label: "Web design", src: "/work/web-flexrotor.mp4", poster: "/work/web-flexrotor.jpg", aspect: 16 / 10, placeholder: false },
  // Natursense "Nagradna igra" giveaway reel: title, gift packs, the prize set
  campaign: { id: "campaign", label: "Campaigns", src: "/work/campaign-natursense.mp4", poster: "/work/campaign-natursense.jpg", aspect: 4 / 5, placeholder: false },
  // Video production: a stylised editor in 3D, push into the viewer, ten cuts of real work,
  // the six-blade aperture resolves into the mark (tools/video-production)
  film: { id: "film", label: "Video production", src: "/work/video-production.mp4", poster: "/work/video-production.jpg", aspect: 16 / 9, placeholder: false },
  // Flex-ROTOR shop reel: Lali at the desk, then the website walkthrough animation
  social: { id: "social", label: "Social content", src: "/work/social-flexrotor.mp4", poster: "/work/social-flexrotor.jpg", aspect: 9 / 16, placeholder: false },
  // Z CUTS: end of the mini-game boss fight, then the merch drop
  motion: { id: "motion", label: "Motion design", src: "/work/motion-zcuts.mp4", poster: "/work/motion-zcuts.jpg", aspect: 3 / 4, placeholder: false },
} satisfies Record<string, Work>;

export type WorkId = keyof typeof works;

/** x / y: card centre in % of the stage. w: card width. */
type Place = { x: number; y: number; w: string };

/**
 * The wall. Rotation is NOT set per card: it is derived in CSS from each
 * card's position, so every card faces the same viewpoint (one curved wall).
 * `rz` adds a little hand-placed tilt. `depth` scales pointer parallax.
 *
 * d = desktop (≥1024), t = tablet (640–1023), m = phone (<640).
 * Desktop widths are capped by viewport height too (min(vw, vh)), so short,
 * wide laptop screens don't stack cards into each other.
 * A slot without `t` / `m` is hidden at that size.
 * Six cards on desktop: the five work types, plus one silent repeat.
 * `caption`: each category is captioned once; the repeat stays silent.
 * `band`: on phones, bottom-band cards put the caption above the card.
 */
export type Slot = {
  work: WorkId;
  caption: boolean;
  rz: number;
  depth: number;
  d: Place;
  t?: Place;
  m?: Place & { band: "top" | "bottom" };
};

export const slots: Slot[] = [
  // large — outer corners, bleeding off the edge
  { work: "web", caption: true, rz: -4, depth: 1,
    d: { x: 12, y: 15, w: "clamp(180px, min(21vw, 36vh), 380px)" },
    t: { x: 13, y: 12, w: "32vw" } },
  { work: "film", caption: true, rz: 3, depth: 1,
    d: { x: 86, y: 86, w: "clamp(180px, min(21vw, 36vh), 380px)" },
    t: { x: 85, y: 88, w: "34vw" },
    m: { x: 24, y: 10, w: "56vw", band: "top" } },

  // medium
  { work: "campaign", caption: true, rz: 5, depth: 0.75,
    d: { x: 89, y: 16, w: "clamp(120px, min(13.5vw, 24vh), 240px)" },
    t: { x: 88, y: 13, w: "19vw" },
    m: { x: 82, y: 95, w: "36vw", band: "bottom" } },
  { work: "social", caption: true, rz: -3, depth: 0.75,
    d: { x: 4, y: 48, w: "clamp(84px, min(9vw, 15.5vh), 165px)" },
    t: { x: 5, y: 52, w: "12vw" },
    m: { x: 84, y: 12, w: "24vw", band: "top" } },
  { work: "motion", caption: true, rz: -6, depth: 0.75,
    d: { x: 15, y: 83, w: "clamp(100px, min(10.5vw, 19vh), 190px)" },
    t: { x: 14, y: 88, w: "19vw" },
    m: { x: 16, y: 94, w: "29vw", band: "bottom" } },
  { work: "web2", caption: false, rz: 2, depth: 0.75,
    d: { x: 95, y: 50, w: "clamp(130px, min(15vw, 26vh), 260px)" },
    t: { x: 96, y: 52, w: "19vw" } },

];
