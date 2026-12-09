import w from "./waymarker.module.css";

/*
 * A Camino waymarker (mojón) on the pavement beside the bus shelter (author request, 7 December 2026), drawn after a
 * reference photograph of a Galician granite marker the author supplied: a post of pale speckled granite, tapering
 * slightly towards the top (author request); the blue tile set in a grey recess near the top, carrying the route's shell (thin yellow
 * rays fanning from a small half-disc hinge, with the hinge's short upright bar on the left); the raised yellow arrow
 * (a thin shaft into a head of two broad barbs); the dark bronze kilometre plaque, left blank (author request). Seen very slightly from above (a sliver of the top), light from the
 * front left. Decorative only. Positioned by .waymarker in spain.module.css; viewBox 80 × 212.
 */

// The shell, traced from the reference tile: ray ends around a hinge at (24.1, 49).
const hinge = [24.1, 49] as const;
const rayEnds: [number, number][] = [
  [29.5, 32], [39.7, 28.9], [50.5, 32], [57.2, 39.4], [59, 49.4], [56.3, 59], [49.1, 65.8], [39.4, 67.6], [29.9, 64.9],
];
// Each ray a slim wedge: .5 wide at the hinge, 1.5 at its end.
const rays = rayEnds.map(([x, y]) => {
  const [hx, hy] = hinge, dx = x - hx, dy = y - hy, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
  const p = (px: number, py: number) => `${px.toFixed(2)} ${py.toFixed(2)}`;
  return `M${p(hx + nx * .25, hy + ny * .25)}L${p(x + nx * .75, y + ny * .75)}L${p(x - nx * .75, y - ny * .75)}L${p(hx - nx * .25, hy - ny * .25)}Z`;
}).join("");

// The post: a trapezium, 62 wide at the top and 72 at the foot.
const body = "M9 12 H71 L76 208 H4 Z";

// The arrow, traced from the reference and turned to point right (towards the shelter).
const arrow = "M60 112.8 L48.6 101.7 L44 105.6 L50.9 109.6 L22.8 109 L22 114.3 L50.4 114.7 L44 118.4 L48.9 121.9 Z";

// Granite: a fixed scatter of fine dark and light grains (deterministic, drawn once).
const hash = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
const grains = Array.from({ length: 130 }, (_, i) => ({
  x: +(5 + hash(i + 1) * 70).toFixed(2), y: +(13 + hash(i + 501) * 192).toFixed(2), r: +(.3 + hash(i + 999) * .4).toFixed(2), light: hash(i + 77) < .35,
}));

export default function Waymarker({ className }: { className?: string }) {
  return (
    <span className={`${w.marker} ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 80 212">
        <defs>
          <linearGradient id="wm-face" x1="0" x2="1">
            <stop offset="0" stopColor="#e4e0d7" /><stop offset=".55" stopColor="#d6d1c6" /><stop offset="1" stopColor="#bdb7ab" />
          </linearGradient>
          <clipPath id="wm-body"><path d={body} /></clipPath>
          {/* Fine granite speckle and soft weathering, as noise rather than drawn dots. */}
          <filter id="wm-speckle" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" />
            <feColorMatrix values="0 0 0 0 .36  0 0 0 0 .34  0 0 0 0 .3  0 0 0 -2.4 1.25" />
          </filter>
          <filter id="wm-weather" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".035 .012" numOctaves="3" seed="11" />
            <feColorMatrix values="0 0 0 0 .45  0 0 0 0 .42  0 0 0 0 .34  0 0 0 1.1 -.45" />
          </filter>
          <filter id="wm-blur"><feGaussianBlur stdDeviation="1.6" /></filter>
          <linearGradient id="wm-dirt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6b604c" stopOpacity="0" /><stop offset="1" stopColor="#6b604c" stopOpacity=".38" />
          </linearGradient>
          <linearGradient id="wm-tile" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3a43a6" /><stop offset="1" stopColor="#2c3484" />
          </linearGradient>
        </defs>
        {/* Contact shadow, then the post: face, lit and shaded arrises, and the top seen from just above. */}
        <ellipse className={w.shadow} cx="44" cy="208" rx="42" ry="3.6" filter="url(#wm-blur)" />
        <path fill="url(#wm-face)" d={body} />
        <path className={w.arrisLit} d="M9 12 H11.1 L6.2 208 H4 Z" />
        <path className={w.arrisShade} d="M68.7 12 H71 L76 208 H73.6 Z" />
        <path className={w.top} d="M9 12 H71 L69.6 8.2 Q69.4 7.8 68.8 7.8 H11.2 Q10.6 7.8 10.4 8.2 Z" />
        <g clipPath="url(#wm-body)">
          <rect x="0" y="0" width="80" height="212" filter="url(#wm-weather)" opacity=".5" />
          <rect x="0" y="0" width="80" height="212" filter="url(#wm-speckle)" opacity=".55" />
          {grains.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} className={g.light ? w.grainLight : w.grain} />)}
          {/* Soil splash and damp darkening at the foot. */}
          <rect x="0" y="176" width="80" height="34" fill="url(#wm-dirt)" />
        </g>
        {/* The blue tile in its grey recess (the recess's top and left walls in shade), drawn at 85% (author request). */}
        <g transform="translate(40 48) scale(.85) translate(-40 -48)">
        <rect className={w.recess} x="11.5" y="20" width="57" height="56" />
        <path className={w.recessShade} d="M11.5 76 V20 H68.5 L66.5 22 H13.5 V74 Z" />
        <rect fill="url(#wm-tile)" x="13.5" y="22" width="53" height="52" />
        <rect className={w.tileWear} x="13.5" y="22" width="53" height="52" filter="url(#wm-speckle)" />
        <g className={w.gold}>
          <path d={rays} />
          <path d="M24.4 44.8 A4.2 4.2 0 0 0 24.4 53.2 Z" />
          <rect x="22.6" y="39.8" width="1.8" height="18.4" />
        </g>
        </g>
        {/* The raised arrow: a shaded lower edge, then its face. */}
        <path className={w.arrowEdge} d={arrow} transform="translate(.4 .6)" />
        <path className={w.gold} d={arrow} />
        {/* The bronze kilometre plaque, blank. */}
        <rect className={w.kmFrame} x="17" y="137" width="46" height="9.4" rx=".6" />
        <rect className={w.km} x="18" y="138" width="44" height="7.4" />
              </svg>
    </span>
  );
}
