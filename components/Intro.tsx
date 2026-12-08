/**
 * The shutter intro, drawn from the logo's six-blade aperture.
 *
 * It is plain server-rendered SVG: the blades turn with SMIL and the whole
 * iris scales away with CSS, so it plays from the very first paint, before
 * React hydrates. A tiny script in <head> decides whether it runs at all
 * (first visit in this tab, motion allowed, JavaScript on).
 *
 * Geometry (viewBox -100…100): six blades, one per 60°, each pivoting on the
 * rim (R = 70). Each blade is a large sheet whose inner edge is a shallow
 * curve; turning every blade −88° about its pivot pulls those edges out to
 * the rim, which opens a curved-hexagon hole — the same spiral the logo shows.
 */
const R = 70;
const L = 2.3 * R;
const BOW = 30;
const BLADE = `M0 0Q${-L / 2} ${-BOW} ${-L} 0L${-L} ${L}L0 ${L}Z`;
const EDGE = `M0 0Q${-L / 2} ${-BOW} ${-L} 0`;
const FRAME = `M-2000-2000H2000V2000H-2000ZM${R} 0A${R} ${R} 0 1 0 ${-R} 0A${R} ${R} 0 1 0 ${R} 0Z`;

const OPEN = {
  attributeName: "transform",
  type: "rotate",
  from: "0 0 0",
  to: "-88 0 0",
  begin: "0.3s",
  dur: "1.05s",
  fill: "freeze",
  calcMode: "spline",
  keyTimes: "0;1",
  keySplines: "0.7 0 0.25 1",
} as const;

export default function Intro() {
  return (
    <div id="intro" aria-hidden="true">
      <svg className="iris" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid meet">
        <defs>
          <clipPath id="iris-lens">
            <circle r={R} />
          </clipPath>
          <linearGradient id="iris-metal" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={-L * 0.7} y2={L * 0.25}>
            <stop offset="0" stopColor="#1b1c1f" />
            <stop offset="0.45" stopColor="#7d8288" />
            <stop offset="0.7" stopColor="#c4c8cc" />
            <stop offset="1" stopColor="#3d4045" />
          </linearGradient>
        </defs>

        <path d={FRAME} fill="#000" fillRule="evenodd" />

        <g clipPath="url(#iris-lens)">
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 60})`}>
              <g transform={`translate(${R} 0)`}>
                <g>
                  <path d={BLADE} fill="url(#iris-metal)" />
                  <path d={EDGE} fill="none" stroke="rgba(240,240,236,0.7)" strokeWidth="0.5" />
                  <animateTransform {...OPEN} />
                </g>
              </g>
            </g>
          ))}
        </g>

        <circle r={R} fill="none" stroke="#2c2e32" strokeWidth="1" />
      </svg>
    </div>
  );
}
