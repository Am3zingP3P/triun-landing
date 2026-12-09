// Builds the stylised editor DOM (one 1280×720 slab). Coordinates are the plan's master pixels.
// Depth (translateZ) gives the layers a little parallax: slab 0, panels +4, thumbs +8,
// ruler +6, clips/waveforms +10, playhead +22. Opacity is only ever set on leaf elements.
import { IN_X, OUT_X, TITLE_SEQ, ACCENT, PX, SEQ_X0 } from '../config/timeline.js';

const NS = 'http://www.w3.org/2000/svg';
const ed = () => document.getElementById('editor');

export function el(cls, x, y, w, h, z = 0, html = '') {
  const d = document.createElement('div');
  d.className = 'el ' + cls;
  Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px',
    transform: `translateZ(${z}px)` });
  d.dataset.z = z;
  if (html) d.innerHTML = html;
  ed().appendChild(d);
  return d;
}

function text(s, x, y, size, weight, color, z = 4, extra = {}) {
  const d = el('txt', x, y, 0, size, z);
  d.textContent = s;
  Object.assign(d.style, { fontSize: size + 'px', fontWeight: weight, color, width: 'auto', ...extra });
  return d;
}

export function tcHTML(frames) {
  const f = Math.max(0, Math.round(frames));
  const ff = f % 30, s = Math.floor(f / 30) % 60, m = Math.floor(f / 1800) % 60;
  const parts = ['00', String(m).padStart(2, '0'), String(s).padStart(2, '0'), String(ff).padStart(2, '0')];
  return parts.map(p => [...p].map(c => `<span class="d">${c}</span>`).join('')).join('<span class="c">:</span>');
}

const ICONS = {
  arrow: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M4 2l8 6-3.6.8L10.6 13l-1.6.8-2.2-4.2L4 12z" fill="currentColor"/></svg>',
  blade: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 13L11.5 4.5l1.6 1.6L4.6 14.6z M11.5 4.5L13.5 2.5" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>',
  magnet: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M4 3v5a4 4 0 008 0V3" stroke="currentColor" stroke-width="2" fill="none"/><path d="M3 3h3M10 3h3" stroke="currentColor" stroke-width="2"/></svg>',
  lock: '<svg viewBox="0 0 10 10" width="10" height="10"><rect x="1.5" y="4.5" width="7" height="5" rx="1" fill="currentColor"/><path d="M3 4.5V3a2 2 0 014 0v1.5" stroke="currentColor" fill="none"/></svg>',
  eye: '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M0.5 5C2 2.2 8 2.2 9.5 5 8 7.8 2 7.8 0.5 5z" stroke="currentColor" fill="none"/><circle cx="5" cy="5" r="1.4" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 2v8M10 2L4 6l6 4z" stroke="currentColor" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 12 12" width="12" height="12"><path d="M3 2l7 4-7 4z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 12 12" width="12" height="12"><path d="M10 2v8M2 2l6 4-6 4z" stroke="currentColor" fill="currentColor"/></svg>',
};

function wavePath(peaks, w, h) {
  const mid = h / 2, amp = h * 0.4;
  let top = `M0 ${mid}`, bot = '';
  const n = peaks.length;
  for (let i = 0; i < w; i++) {
    const v = peaks[Math.min(n - 1, Math.floor(i / w * n))] || 0;
    top += ` L${i} ${(mid - v * amp).toFixed(1)}`;
    bot = ` L${i} ${(mid + v * amp).toFixed(1)}` + bot;
  }
  return top + bot + ' Z';
}

function waveSVG(peaks, w, h) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('width', w); s.setAttribute('height', h); s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', wavePath(peaks, w, h));
  p.setAttribute('fill', 'rgba(217,220,223,0.6)');
  s.appendChild(p);
  return s;
}

const thumbSrc = (id, k) => `../.cache/thumbs/${id}/${String(k).padStart(4, '0')}.jpg`;

// a V1 video clip with name bar + filmstrip (frames of its own shot every 100 px)
function videoClip(shot, x, w, firstFrame, name, z = 10) {
  const c = el('clip', x, 553, w - 1, 66, z);
  c.innerHTML = `<div class="name">${name}</div><div class="strip"></div>`;
  const strip = c.querySelector('.strip');
  for (let px = 0; px < w; px += 100) {
    const k = Math.min(shot.frames - 1, firstFrame + Math.floor(px / PX));
    const im = document.createElement('img');
    im.src = thumbSrc(shot.id, k);
    im.style.left = px + 'px';
    strip.appendChild(im);
  }
  return c;
}

function audioClip(peaks, x, w, y, z = 10) {
  const c = el('aclip', x, y, w - 1, 30, z);
  c.appendChild(waveSVG(peaks, w - 1, 30));
  return c;
}

export async function buildEditor(shots, peaks) {
  const E = {};
  el('slab', 0, 0, 1280, 720, 0);
  el('topbar', 0, 0, 1280, 36, 2);
  text('TRIUN_showreel_v3', 20, 12, 13, 500, '#8e939a', 3);
  text('1920 × 1080', 1110, 12, 13, 500, '#8e939a', 3);
  text('30p', 1222, 12, 13, 500, '#8e939a', 3);

  // clip panel
  el('panel', 16, 48, 288, 376, 4);
  text('Clips', 28, 58, 12, 600, '#eceef0', 5);
  const pick = ['S1', 'S2', 'S4', 'S6', 'S8', 'S10'];
  pick.forEach((id, i) => {
    const s = shots.find(q => q.id === id);
    const x = i % 2 ? 160 : 24, y = [76, 176, 276][Math.floor(i / 2)];
    const im = el('thumb', x, y, 128, 72, 8);
    im.innerHTML = `<img class="thumb" src="${thumbSrc(id, Math.floor(s.frames / 2))}" width="128" height="72">`;
    text(`A001_C${String(i + 1).padStart(3, '0')}`, x, y + 78, 10, 500, '#8e939a', 6);
  });

  // viewer
  const vimg = document.createElement('img');
  vimg.className = 'el viewer';
  Object.assign(vimg.style, { left: '320px', top: '52px', width: '640px', height: '360px', transform: 'translateZ(0px)' });
  ed().appendChild(vimg);
  E.viewer = vimg;
  el('outline', 319, 51, 642, 362, 1);
  E.guides = [el('guide', 352, 70, 576, 324, 1), el('guide', 384, 88, 512, 288, 1),
              el('guide', 632, 232, 16, 0, 1), el('guide', 640, 224, 0, 16, 1)];
  E.guides[2].style.borderWidth = '1px 0 0 0'; E.guides[3].style.borderWidth = '0 0 0 1px';
  el('bar', 320, 416, 640, 20, 2);
  const tr = el('icon', 610, 420, 60, 12, 3,
    `<span style="position:absolute;left:0">${ICONS.prev}</span><span style="position:absolute;left:24px">${ICONS.play}</span><span style="position:absolute;left:48px">${ICONS.next}</span>`);
  E.vtc = el('txt tc', 862, 420, 90, 13, 3);
  Object.assign(E.vtc.style, { fontSize: '13px', fontWeight: 500, color: '#8e939a' });

  // inspector
  el('panel', 976, 48, 288, 376, 4);
  text('Clip', 988, 58, 12, 600, '#eceef0', 5);
  [['Clip', 'A001_C010'], ['Duration', '00:00:01:20'], ['Source', '3840 × 2160'],
   ['Frame rate', '30'], ['Speed', '100%'], ['Opacity', '100%']].forEach(([k, v], i) => {
    text(k, 988, 90 + i * 28, 11, 500, '#8e939a', 5);
    text(v, 1120, 90 + i * 28, 11, 500, '#eceef0', 5);
  });

  // timeline toolbar
  el('bar', 0, 440, 1280, 30, 2);
  E.tc = el('txt tc', 16, 442, 200, 26, 4);
  Object.assign(E.tc.style, { fontSize: '26px', fontWeight: 500, color: '#eceef0' });
  E.tools = ['arrow', 'blade', 'magnet'].map((k, i) => el('icon', 220 + i * 32, 447, 16, 16, 4, ICONS[k]));
  E.tools[0].classList.add('on');
  const zs = el('', 1100, 454, 160, 2, 3); zs.style.background = 'rgba(217,220,223,0.25)';
  const zk = el('', 1170, 450, 10, 10, 4); Object.assign(zk.style, { background: '#d9dcdf', borderRadius: '5px' });

  // ruler
  const ruler = el('', 120, 472, 1160, 22, 6);
  ruler.style.background = '#0f0f11';
  for (let f = 0; f <= 376; f += 10) {
    const x = SEQ_X0 + f * PX;
    if (x > 1280) break;
    const major = f % 30 === 0;
    const t = el('', x, major ? 486 : 490, 1, major ? 8 : 4, 6);
    t.style.background = `rgba(142,147,154,${major ? 0.6 : 0.35})`;
    if (f % 60 === 0) {
      const lab = text('', x + 4, 475, 11, 500, 'rgba(142,147,154,0.7)', 6);
      lab.classList.add('tc'); lab.innerHTML = tcHTML(f);
    }
  }
  E.range = el('', IN_X, 472, OUT_X - IN_X, 22, 6.5);
  E.range.style.background = 'rgba(236,238,240,0.12)';
  const bracket = (x, side) => {
    const b = el('', x - (side === 'in' ? 0 : 6), 476, 6, 10, 7);
    Object.assign(b.style, { borderTop: `2px solid ${ACCENT}`, borderBottom: `2px solid ${ACCENT}`,
      [side === 'in' ? 'borderLeft' : 'borderRight']: `2px solid ${ACCENT}` });
    return b;
  };
  E.inB = bracket(IN_X, 'in'); E.outB = bracket(OUT_X, 'out');

  // track headers + tracks
  el('', 0, 494, 120, 214, 2).style.background = '#161618';
  [['V2', 496, 50], ['V1', 550, 72], ['A1', 628, 36], ['A2', 668, 36]].forEach(([n, y, h]) => {
    text(n, 14, y + h / 2 - 7, 14, 600, 'rgba(217,220,223,0.75)', 3, { fontStretch: '112%', letterSpacing: '0.04em' });
    const isV = n[0] === 'V';
    el('icon', 62, y + h / 2 - 5, 10, 10, 3, isV ? ICONS.lock : '<span style="font-size:9px;font-weight:700">M</span>');
    el('icon', 82, y + h / 2 - 5, 10, 10, 3, isV ? ICONS.eye : '<span style="font-size:9px;font-weight:700">S</span>');
    el('track', 120, y, 1160, h, 1).style.background = isV ? '#0f0f11' : '#0d0d0f';
  });
  el('', 0, 624, 1280, 2, 2).style.background = '#26272a';

  // clips (pre-cut layout). C10 exists whole and as two pieces for the razor move.
  E.clips = {};
  let x = SEQ_X0;
  shots.forEach((s, i) => {
    const w = s.frames_pre * PX;
    const name = `A001_C${String(i + 1).padStart(3, '0')}`;
    if (s.id === 'S10') {
      E.c10 = videoClip(s, x, w, 0, name);
      E.c10a = videoClip(s, x, 84, 0, name);
      E.c10b = videoClip(s, x + 84, w - 84, 28, name);
      E.c10a.style.display = E.c10b.style.display = 'none';
      E.a10 = audioClip(peaks[s.id], x, w, 671);
      E.a10a = audioClip(peaks[s.id].slice(0, 84), x, 84, 671);
      E.a10b = audioClip(peaks[s.id].slice(84), x + 84, w - 84, 671);
      E.a10a.style.display = E.a10b.style.display = 'none';
    } else {
      videoClip(s, x, w, 0, name);
      audioClip(peaks[s.id], x, w, 671);
    }
    x += w;
  });
  // V2 title clip and A1 music bed
  const tx = SEQ_X0 + TITLE_SEQ[0] * PX;
  E.titleClip = el('clip', tx, 499, (TITLE_SEQ[1] - TITLE_SEQ[0]) * PX - 1, 44, 10,
    '<div class="name">TRIUN MEDIA</div>');
  E.titleClip.style.background = '#3a3c40';
  E.a1 = audioClip(peaks.A1, IN_X, OUT_X - IN_X, 631);

  // playhead (line + head)
  E.ph = el('', 0, 472, 14, 232, 22,
    `<svg width="14" height="232" viewBox="0 0 14 232"><path d="M0 0h14v7l-7 5-7-5z" fill="${ACCENT}"/><rect x="5.5" y="10" width="3" height="222" fill="${ACCENT}"/></svg>`);
  return E;
}
