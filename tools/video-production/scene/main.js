// One deterministic clock: window.renderFrame(f, sub) draws frame f at sub-frame offset sub.
// Discrete state (layer, shot, source frame, edit state) follows the integer frame;
// continuous values (camera, playhead, drift, blades, tracking) follow t = f + sub.
import { T, PX, SEQ_X0, CAM, HANDOFF, SWAP_BACK, PLAYHEAD, EDIT, LOGO, TITLE_SEQ, IN_X, OUT_X } from '../config/timeline.js';
import { E, seg, lerp, logLerp } from './ease.js';
import { buildEditor, tcHTML } from './editor.js';

const $ = (id) => document.getElementById(id);
const frameSrc = (id, k) => `../.cache/frames/${id}/${String(k).padStart(4, '0')}.jpg`;
const TITLE_CARD = '../.cache/title_card.png';
const params = new URLSearchParams(location.search);

let SHOTS, ED;

// ---------- timing ----------
export function cameraAt(t) {
  const { P0, PF } = CAM;
  if (t < CAM.pull[0]) {
    const p = Math.pow(seg(t, CAM.push[0], CAM.push[1]), 3);
    const k = E.inOutCubic(seg(t, CAM.untilt[0], CAM.untilt[1]));
    return { s: logLerp(P0.s, PF.s, p), ty: lerp(P0.ty, PF.ty, p), rx: lerp(P0.rx, 0, k), ry: lerp(P0.ry, 0, k) };
  }
  const q = E.inOutQuart(seg(t, CAM.pull[0], CAM.pull[1]));
  const r = E.inOutCubic(seg(t, CAM.retilt[0], CAM.retilt[1]));
  return { s: logLerp(PF.s, P0.s, q), ty: lerp(PF.ty, P0.ty, q), rx: lerp(0, P0.rx, r), ry: lerp(0, P0.ry, r) };
}

export function playheadX(t) {
  if (t < 4) return PLAYHEAD.park;
  if (t < 16) return lerp(PLAYHEAD.park, PLAYHEAD.in, E.inOutQuart(seg(t, 4, 16)));
  if (t < 18) return PLAYHEAD.in;
  if (t < SWAP_BACK) return PLAYHEAD.in + PX * (t - 18);
  // pull-back: pre-cut coordinates, the title clip's k-th frame sits at 792 + 3k
  return Math.min(PLAYHEAD.park, 792 + PX * (t - 210));
}

// which picture the viewer shows, from the playhead position (pre-cut sequence)
function viewerSrcAt(f, t) {
  if (f < 4 || f >= SWAP_BACK) return TITLE_CARD;
  const seq = Math.floor((playheadX(t) - SEQ_X0) / PX + 1e-6);
  if (seq >= TITLE_SEQ[0]) return TITLE_CARD;
  for (const s of SHOTS) if (seq >= s.pre[0] && seq < s.pre[1]) return frameSrc(s.id, seq - s.pre[0]);
  return frameSrc('S1', 0);
}

// montage: shot and drift (sequence frame = f − 18, post-cut ranges)
function shotAt(f) {
  if (f >= 210) return null;
  const seq = f - 18;
  const s = SHOTS.find(q => seq >= q.post[0] && seq < q.post[1]) || SHOTS[0];
  return { s, k: Math.min(s.frames - 1, Math.max(0, seq - s.post[0])) };
}

function driftOf(shot, t) {
  const s = shot.s;
  if (s.move === 'land') {
    const z = lerp(1.0, 1.12, E.outQuart(seg(t, HANDOFF, HANDOFF + 12)));
    return { tx: 0, sc: Math.max(1.0, z) };
  }
  const a = s.post[0] + 18, b = s.post[1] + 18;
  const p = seg(t, a, b);
  const m = s.moveSpec || {};
  const tx = m.tx ? lerp(m.tx[0], m.tx[1], p) : 0;
  const sc = Array.isArray(m.s) ? lerp(m.s[0], m.s[1], p) : (m.s || 1.04);
  return { tx, sc };
}

// ---------- iris (6 spiral blades) ----------
const NS = 'http://www.w3.org/2000/svg';
let irisBlades = [];
function buildIris() {
  const svg = $('iris');
  const defs = document.createElementNS(NS, 'defs');
  svg.appendChild(defs);
  for (let i = 0; i < 6; i++) {
    const g = document.createElementNS(NS, 'linearGradient');
    g.id = 'bg' + i;
    g.setAttribute('gradientUnits', 'objectBoundingBox');
    g.setAttribute('gradientTransform', `rotate(${i * 60 + 20} .5 .5)`);
    g.innerHTML = '<stop offset="0"/><stop offset="1"/>';
    defs.appendChild(g);
    const blade = document.createElementNS(NS, 'path');
    blade.setAttribute('fill', `url(#bg${i})`);
    const seamDark = document.createElementNS(NS, 'path');
    seamDark.setAttribute('fill', 'none'); seamDark.setAttribute('stroke', '#050505'); seamDark.setAttribute('stroke-width', '2');
    const seamLight = document.createElementNS(NS, 'path');
    seamLight.setAttribute('fill', 'none'); seamLight.setAttribute('stroke', 'rgba(217,220,223,.45)'); seamLight.setAttribute('stroke-width', '1');
    svg.append(blade, seamDark, seamLight);
    irisBlades.push({ g, blade, seamDark, seamLight });
  }
}

function seamPts(i, cx, cy, R, r, a) {
  const pts = [];
  for (let j = 0; j <= 24; j++) {
    const rho = r + (R - r) * j / 24;
    const th = (a + 60 * i + 50 * ((rho - r) / Math.max(1e-6, R - r))) * Math.PI / 180;
    pts.push([cx + rho * Math.cos(th), cy + rho * Math.sin(th)]);
  }
  return pts;
}
const P = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

function drawIris(t) {
  const svg = $('iris');
  let cx = 640, cy = 360, R = 760, r = 760, a = 0, op = 1, lighten = 0;
  if (t < LOGO.close[0]) { svg.style.display = 'none'; return; }
  if (t < LOGO.close[1]) {
    const p = E.inCubic(seg(t, LOGO.close[0], LOGO.close[1]));
    r = lerp(760, 0, p); a = lerp(0, 32, p);
  } else {
    const p = E.outExpo(seg(t, LOGO.resolve[0], LOGO.resolve[1]));
    cx = lerp(640, LOGO.hole[0], p); cy = lerp(360, LOGO.hole[1], p);
    R = logLerp(760, LOGO.ring_r, p); r = R * 0.375 * p; a = lerp(32, 0, p);
    lighten = seg(t, LOGO.lighten[0], LOGO.lighten[1]);
    op = 1 - seg(t, LOGO.vecOut[0], LOGO.vecOut[1]);
  }
  if (op <= 0) { svg.style.display = 'none'; return; }
  svg.style.display = 'block';
  const c0 = mix('#1f2124', '#5d6166', lighten), c1 = mix('#3d4146', '#b4b8bd', lighten);
  for (let i = 0; i < 6; i++) {
    const b = irisBlades[i];
    const s0 = seamPts(i, cx, cy, R, r, a), s1 = seamPts((i + 1) % 6, cx, cy, R, r, a).map(q => q);
    // close the blade: seam i (r→R), arc along R to seam i+1, seam i+1 (R→r), arc along r back
    const th = (k, rho) => (a + 60 * k + (rho === R ? 50 : 0)) * Math.PI / 180;
    let d = `M${P(s0[0])}`;
    s0.forEach(q => { d += ` L${P(q)}`; });
    d += ` A${R} ${R} 0 0 1 ${P(s1[24])}`;
    for (let j = 23; j >= 0; j--) d += ` L${P(s1[j])}`;
    if (r > 0.5) d += ` A${r} ${r} 0 0 0 ${P(s0[0])}`;
    d += ' Z';
    b.blade.setAttribute('d', d);
    let sd = `M${P(s0[0])}`; s0.forEach(q => { sd += ` L${P(q)}`; });
    b.seamDark.setAttribute('d', sd); b.seamLight.setAttribute('d', sd);
    const st = b.g.querySelectorAll('stop');
    st[0].setAttribute('stop-color', c0); st[1].setAttribute('stop-color', c1);
    [b.blade, b.seamDark, b.seamLight].forEach(n => n.setAttribute('opacity', op));
  }
}

function mix(h0, h1, p) {
  const a = h0.match(/\w\w/g).map(x => parseInt(x, 16)), b = h1.match(/\w\w/g).map(x => parseInt(x, 16));
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], p)).toString(16).padStart(2, '0')).join('');
}

// ---------- mark + wordmark + one light sweep ----------
const WORD = 'TRIUN MEDIA';
function buildTitle() {
  const [x, y, w, h] = LOGO.png_box;
  Object.assign($('mark').style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  Object.assign($('sweep').style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  $('word').style.top = (540 - 52 * 0.74) + 'px';
  $('word').innerHTML = [...WORD].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
}

function drawTitle(t, bake) {
  const [x, y, w, h] = LOGO.png_box;
  const [hx, hy] = LOGO.hole;
  // the mark: fades in through a widening circle from the aperture, turning with the blades
  const show = seg(t, LOGO.png[0], LOGO.png[1]);
  const rad = lerp(0, 300, E.outCubic(seg(t, LOGO.clip[0], LOGO.clip[1])));
  const rot = t < LOGO.resolve[1] ? lerp(32, 0, E.outExpo(seg(t, LOGO.resolve[0], LOGO.resolve[1]))) : 0;
  const m = $('mark');
  m.style.opacity = show;
  m.style.clipPath = `circle(${rad}px at ${hx - x}px ${hy - y}px)`;
  m.style.transformOrigin = `${hx - x}px ${hy - y}px`;
  m.style.transform = `rotate(${rot}deg)`;
  // wordmark: tracking closes from .90em to .46em, letters appear from the centre outwards
  const pw = E.outExpo(seg(t, LOGO.word[0], LOGO.word[1]));
  const ls = lerp(0.90, 0.46, pw);
  const wd = $('word');
  wd.style.letterSpacing = ls + 'em';
  wd.style.paddingLeft = ls + 'em';
  [...wd.children].forEach((sp, i) => {
    const s0 = LOGO.word[0] + Math.abs(i - 5);
    sp.style.opacity = E.outCubic(seg(t, s0, s0 + 14));
  });
  // one warm sweep across the metal only (masked to the mark), never on the type
  const sw = $('sweep');
  if (bake || t < LOGO.sweep[0] || t >= LOGO.sweep[1]) { sw.style.display = 'none'; }
  else {
    sw.style.display = 'block';
    const p = E.inOutCubic(seg(t, LOGO.sweep[0], LOGO.sweep[1]));
    $('band').style.left = lerp(-120, w + 60, p) + 'px';
  }
}

// ---------- editor state ----------
function applyCamera(c) {
  $('editor').style.transform =
    `translate3d(0px,${c.ty}px,0px) rotateX(${c.rx}deg) rotateY(${c.ry}deg) scale3d(${c.s},${c.s},${c.s})`;
}

const z = (n) => +n.dataset.z;
function setT(n, extra = '') { n.style.transform = `translateZ(${z(n)}px) ${extra}`; }

function applyEdit(f, t) {
  const cut = f >= EDIT.cut && f < 150;               // hidden reset at 150 (editor not visible)
  ED.c10.style.display = ED.a10.style.display = cut ? 'none' : 'block';
  [ED.c10a, ED.c10b, ED.a10a, ED.a10b].forEach(n => n.style.display = cut ? 'block' : 'none');
  ED.tools[1].classList.toggle('on', f >= EDIT.bladeOn && f < EDIT.bladeOff);
  ED.tools[0].classList.toggle('on', !(f >= EDIT.bladeOn && f < EDIT.bladeOff));
  if (cut) {
    const gap = 2 * E.outCubic(seg(t, EDIT.gap[0], EDIT.gap[1]));
    const lp = E.inCubic(seg(t, EDIT.lift[0], EDIT.lift[1]));
    [ED.c10b, ED.a10b].forEach(n => {
      n.style.marginLeft = gap + 'px';
      n.style.transform = `translateZ(${z(n) + 48 * lp}px) translateY(${-10 * lp}px)`;
      n.style.opacity = 1 - lp;
    });
  }
  const rp = cut ? E.inOutQuart(seg(t, EDIT.ripple[0], EDIT.ripple[1])) : 0;
  const sh = -EDIT.shift * rp;
  setT(ED.titleClip, `translateX(${sh}px)`);
  setT(ED.outB, `translateX(${sh}px)`);
  ED.range.style.width = (OUT_X - IN_X + sh) + 'px';
  ED.a1.style.width = (OUT_X - IN_X - 1 + sh) + 'px';
  // safe guides fade out before the hand-off and back during the pull-back
  const g = 1 - seg(t, EDIT.guidesOff[0], EDIT.guidesOff[1]) + (t >= SWAP_BACK ? seg(t, EDIT.guidesOn[0], EDIT.guidesOn[1]) : 0);
  ED.guides.forEach(n => n.style.opacity = Math.min(1, Math.max(0, f >= SWAP_BACK ? seg(t, EDIT.guidesOn[0], EDIT.guidesOn[1]) : g)));
}

function applyPlayhead(x) {
  setT(ED.ph, `translateX(${x - 7}px)`);
  const seqF = Math.round((x - SEQ_X0) / PX);
  ED.tc.innerHTML = tcHTML(seqF);
  ED.vtc.innerHTML = tcHTML(seqF);
}

async function setImg(img, src) {
  if (img.dataset.src === src) return;
  img.dataset.src = src;
  img.src = src;
  try { await img.decode(); } catch (e) { /* missing frame: keep going */ }
}

window.renderFrame = async (f, sub = 0) => {
  const t = (((f + sub) % T) + T) % T;
  const bake = params.get('bake') === 'title';
  const montage = bake || (f >= HANDOFF && f < SWAP_BACK);
  $('editor').style.display = montage ? 'none' : 'block';
  $('montage').style.display = montage ? 'block' : 'none';
  if (!montage) {
    applyCamera(cameraAt(t));
    applyPlayhead(playheadX(t));
    applyEdit(f, t);
    await setImg(ED.viewer, viewerSrcAt(f, t));
  } else {
    const shot = bake ? null : shotAt(f);
    const im = $('shot');
    if (shot) {
      im.style.display = 'block';
      await setImg(im, frameSrc(shot.s.id, shot.s.id === 'S1' ? Math.min(79, f - 18) : shot.k));
      const d = driftOf(shot, t);
      im.style.transform = `translateX(${d.tx}%) scale(${d.sc})`;
    } else im.style.display = 'none';
    drawIris(bake ? 262 : t);
    drawTitle(bake ? 262 : t, bake);
  }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
};

async function init() {
  const cfg = await (await fetch('../config/shots.json')).json();
  let pre = 0, post = 0;
  SHOTS = cfg.shots.map(s => {
    const o = { ...s, moveSpec: s.move && s.move !== 'land' ? s.move : null };
    o.frames_pre = s.frames;               // length on the timeline before the razor
    o.pre = [pre, pre + s.frames]; pre += s.frames;
    o.post = [post, post + s.use]; post += s.use;
    return o;
  });
  const peaks = {};
  for (const id of ['A1', ...SHOTS.map(s => s.id)]) peaks[id] = await (await fetch(`../.cache/peaks/${id}.json`)).json();
  ED = await buildEditor(SHOTS, peaks);
  buildIris();
  buildTitle();
  await document.fonts.ready;
  await Promise.all([...document.images].filter(i => i.src).map(i => i.decode().catch(() => {})));
  window.ready = true;
}
init();
