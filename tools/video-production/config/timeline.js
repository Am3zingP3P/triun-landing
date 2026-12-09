// Every number of the Video production loop lives here.
// Frames are at 30 fps, f = 0…299, and time wraps (t mod 300).
// Sequence frames (the edit on the timeline) map to x = 150 + 3 px per frame.

export const FPS = 30, T = 300;
export const PX = 3, SEQ_X0 = 150;

// camera: editor slab transform = translate3d(0,ty,0) rotateX(rx) rotateY(ry) scale3d(s)
// around the viewer centre (640, 232). PF makes the 640×360 viewer exactly fill 1280×720.
export const CAM = {
  perspective: 2600,
  origin: [640, 232],
  P0: { s: 0.80, ty: 10, rx: 20, ry: 12 },   // frame 0 = poster (tuned from 22°/14° at the styleframe review)
  PF: { s: 2.00, ty: 128, rx: 0, ry: 0 },    // viewer = frame
  push: [18, 85], untilt: [40, 82], pull: [264, 300], retilt: [268, 298],
};

export const HANDOFF = 85;     // editor → full-frame montage (integer frame)
export const SWAP_BACK = 264;  // montage → editor (pull back out of the viewer)

export const PLAYHEAD = { park: 1059, in: 150, scrub: [4, 16], play: 18 };

// the edit move: razor at x 726 trims C10's last 22 frames, the gap ripples closed
export const EDIT = {
  bladeOn: 22, bladeOff: 48, cut: 24, cutX: 726,
  gap: [24, 27], lift: [28, 38], ripple: [34, 48], shift: 66,
  guidesOff: [70, 80], guidesOn: [276, 290],
};

// title clip on V2 and the in/out range (pre-cut sequence frames)
export const TITLE_SEQ = [214, 304];
export const IN_X = 150, OUT_X = 1062;

export const LOGO = {
  close: [194, 210], resolve: [210, 234], lighten: [214, 228],
  png: [222, 232], vecOut: [226, 234], clip: [216, 234],
  word: [216, 244], sweep: [238, 262], hold: [244, 264],
  // final mark: PNG 775×656 drawn at k = 0.5489 → top-left (427.3, 92.2), size 425.4×360.1
  png_box: [427.3, 92.2, 425.4, 360.1],
  hole: [632.6, 226.7], hole_r: 40.3, ring_r: 107.6,
};

// the one colour that is not grey: the playhead / in-out marks (decision D1: silver)
export const ACCENT = '#eceef0';

export const SUBFRAMES = (f) => (f >= 4 && f < 16) ? 12 : (f >= 200 && f < 217) ? 8 : 4;
