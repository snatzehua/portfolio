/*
 * The timber of the cabin's gable window (Norway chapter), drawn to read as real joinery rather than flat strokes
 * (author request, 7 December 2026; refined 9 December 2026 to match the A-frame in a-frame.tsx). In the window's own
 * 100 × 92 box: the outer frame (sloped heads, jambs and a deeper sill), the gable's king post and collar, the transom,
 * the two mullions either side of the glazed door and the door's meeting stiles.
 *
 * - Joinery: the outer frame is mitred at its corners and stands on the sill; the inner members stop against the ones
 *   they meet (mullions and stiles under the transom and on the sill, the collar against the king post, the king post
 *   under the heads, the transom between the jambs), each with a fine joint line.
 * - Grain: every member has its own pine grain along it (never a repeated tile) and a slightly different tone.
 * - Depth: the glass sits about 10 cm back in the frame, so each opening shows the frame's inner faces on the sides away
 *   from the eye (the eye is half way up the window, as in a-frame.tsx): the sill's top and the jambs' sides catch the
 *   sky's light through the glass, the heads' and transom's undersides stay dark, and a dark line runs where the glass
 *   meets the frame. A soft contact shadow lies on the wall round the outside of the frame.
 * - Light: the only light is the aurora outside (author request, 7 December 2026), so the frame is backlit: its faces in
 *   shadow, darkest at the outer frame, with a thin rim of the sky's light on the arrises.
 *
 * The window never moves, so this renders once. Decorative.
 */

type Pt = [number, number];
type Member = { shape: Pt[]; a: Pt; b: Pt; w: number };

const VP: Pt = [50, 50]; // the eye: half way up the window
const GLASS = .98; // the glass line: each opening scaled this much towards the eye (glass about 10 cm back, eye 5 m away)
const S = .84; // the heads' slope
const HW = 2.3; // half the outer frame's width
const HV = HW * Math.hypot(1, S); // the same, measured vertically on the heads
const SILL_TOP = 89.3;

const f = (n: number) => +n.toFixed(2);
const points = (p: Pt[]) => p.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
const hash = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

/** A straight member from a to b (its centre line), w wide, ending square at a and b. */
const bar = (a: Pt, b: Pt, w: number): Member => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / len) * w / 2, ny = ((b[0] - a[0]) / len) * w / 2;
  return { shape: [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], a, b, w };
};

// The outer frame's corners, outside and inside: mitred at the shoulders and the apex.
const eOut: Pt = [-HW, 42 + S * HW - HV], eIn: Pt = [HW, 42 - S * HW + HV];
const aOut: Pt = [50, -HV], aIn: Pt = [50, HV];
const bOut: Pt = [100 + HW, eOut[1]], bIn: Pt = [100 - HW, eIn[1]];

// Drawn in this order, so each member that stops against another runs under it.
const members: Member[] = [
  bar([50, 42], [50, 92], 1.4), // the door's meeting stiles
  bar([33.3, 42], [33.3, 92], 2.8), bar([66.7, 42], [66.7, 92], 2.8), // mullions
  bar([24.8, 22], [75.2, 22], 2.4), // collar
  bar([50, 0], [50, 42], 2.4), // king post
  bar([0, 42], [100, 42], 3.4), // transom
  { shape: [[-HW, SILL_TOP], eOut, eIn, [HW, SILL_TOP]], a: [0, 92], b: [0, 42], w: 2 * HW }, // jambs
  { shape: [bOut, [100 + HW, SILL_TOP], [100 - HW, SILL_TOP], bIn], a: [100, 92], b: [100, 42], w: 2 * HW },
  { shape: [eOut, aOut, aIn, eIn], a: [0, 42], b: [50, 0], w: 2 * HW }, // heads
  { shape: [aOut, bOut, bIn, aIn], a: [50, 0], b: [100, 42], w: 2 * HW },
  bar([-2.7, 92], [102.7, 92], 5.4), // sill
];

// Each member as a board in its own frame: centred, turned so its local −y side faces the light (upper left), with its
// own grain: long streaks along it, in three weights, and its own tone.
const tones = ["#5b3d22", "#573a20", "#5f4025", "#54381f", "#5d3f23", "#593c21"];
const boards = members.map(({ a, b, w }, i) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const rad = (angle * Math.PI) / 180;
  if (-Math.sin(rad) + Math.cos(rad) < 0) angle += 180;
  const len = Math.hypot(dx, dy) + 2 * w; // past the ends, for the mitres
  const grain = ["", "", ""];
  const count = Math.round(len * w * .13);
  for (let g = 0; g < count; g++) {
    const s = i * 101 + g * 7.7;
    const h = .03 + hash(s) * .11, y = -w / 2 + hash(s + 1) * (w - h), l = 5 + hash(s + 2) * 21, x = -len / 2 - 8 + hash(s + 3) * (len + 8);
    const kind = hash(s + 4);
    grain[kind < .4 ? 0 : kind < .7 ? 1 : 2] += `M${f(x)} ${f(y)}h${f(l)}v${f(h)}h${f(-l)}z`;
  }
  return { cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, angle, len, w, tone: tones[Math.floor(hash(i + 31) * tones.length)], grain };
});
const board = (bd: (typeof boards)[number]) => `translate(${f(bd.cx)} ${f(bd.cy)}) rotate(${f(bd.angle)})`;

// The openings, inside the members' faces, and the frame's inner faces that show in each: those on the sides away from
// the eye, between the opening's edge and the glass line. Lit by how much they face up, towards the sky's light.
const head = (x: number) => 42 - S * x + HV; // the left head's inner face
const openings: Pt[][] = [
  [[(42 + HV - 20.8) / S, 20.8], [48.8, head(48.8)], [48.8, 20.8]],
  [[(42 + HV - 23.2) / S, 23.2], [48.8, 23.2], [48.8, 40.3], [(42 + HV - 40.3) / S, 40.3]],
  [[HW, 43.7], [31.9, 43.7], [31.9, SILL_TOP], [HW, SILL_TOP]],
  [[34.7, 43.7], [49.3, 43.7], [49.3, SILL_TOP], [34.7, SILL_TOP]],
];
const mirror = (o: Pt[]): Pt[] => o.map(([x, y]) => [100 - x, y]);
const glassAt = ([x, y]: Pt): Pt => [VP[0] + GLASS * (x - VP[0]), VP[1] + GLASS * (y - VP[1])];
const mix = (t: number, dark: number) => {
  const base = [78, 52, 29], sky = [216, 206, 194];
  return `rgb(${base.map((c, i) => Math.round((c + (sky[i] - c) * t) * (1 - dark))).join(" ")})`;
};
// Each face is lit through the glass, so it is brightest at the glass line and dims towards the room.
const reveals: { d: string; from: Pt; to: Pt; room: string; glass: string }[] = [];
let glassLine = "";
for (const opening of [...openings, ...openings.map(mirror)]) {
  const cx = opening.reduce((s, p) => s + p[0], 0) / opening.length, cy = opening.reduce((s, p) => s + p[1], 0) / opening.length;
  opening.forEach((p, i) => {
    const q = opening[(i + 1) % opening.length];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let nx = (q[1] - p[1]) / len, ny = -(q[0] - p[0]) / len;
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
    if (nx * (mx - VP[0]) + ny * (my - VP[1]) <= 0) return; // this face turns away from the eye
    const gp = glassAt(p), gq = glassAt(q);
    const up = Math.max(0, ny), down = Math.max(0, -ny);
    reveals.push({
      d: `M${points([p, q, gq, gp]).replaceAll(" ", "L")}Z`, from: [mx, my], to: glassAt([mx, my]),
      room: mix(0, .35 + .35 * down), glass: mix(.04 + .16 * up, .05 + .4 * down),
    });
    glassLine += `M${f(gp[0])} ${f(gp[1])}L${f(gq[0])} ${f(gq[1])}`;
  });
}

// The frame's outside, for its contact shadow on the wall (not along the floor).
const outline = `M${points([[-2.7, 94.7], [-2.7, SILL_TOP], [-HW, SILL_TOP], eOut, aOut, bOut, [100 + HW, SILL_TOP], [102.7, SILL_TOP], [102.7, 94.7]]).replaceAll(" ", "L")}`;

export default function GableWindow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 92" aria-hidden="true">
      <defs>
        {/* Backlit: a thin rim of sky light on both arrises, the face between them in shadow. */}
        <linearGradient id="gw-bevel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e9e0f4" stopOpacity=".3" />
          <stop offset=".07" stopColor="#e9e0f4" stopOpacity=".06" />
          <stop offset=".2" stopColor="#000" stopOpacity=".3" />
          <stop offset=".8" stopColor="#000" stopOpacity=".3" />
          <stop offset=".93" stopColor="#e9e0f4" stopOpacity=".05" />
          <stop offset="1" stopColor="#e9e0f4" stopOpacity=".22" />
        </linearGradient>
        {/* The room's darkness over the frame: deepest at the outer frame, away from the middle of the glass. */}
        <radialGradient id="gw-room" gradientUnits="userSpaceOnUse" cx="50" cy="58" r="64">
          <stop offset="0" stopColor="#000" stopOpacity=".42" />
          <stop offset=".7" stopColor="#000" stopOpacity=".62" />
          <stop offset="1" stopColor="#000" stopOpacity=".86" />
        </radialGradient>
        {members.map((m, i) => <clipPath key={i} id={`gw-m${i}`}><polygon points={points(m.shape)} /></clipPath>)}
        {reveals.map((r, i) => (
          <linearGradient key={i} id={`gw-r${i}`} gradientUnits="userSpaceOnUse" x1={f(r.from[0])} y1={f(r.from[1])} x2={f(r.to[0])} y2={f(r.to[1])}>
            <stop offset="0" stopColor={r.room} />
            <stop offset="1" stopColor={r.glass} />
          </linearGradient>
        ))}
        <clipPath id="gw-members">
          {members.map((m, i) => <polygon key={i} points={points(m.shape)} />)}
          {reveals.map((r, i) => <path key={`r${i}`} d={r.d} />)}
        </clipPath>
      </defs>

      {/* The frame's contact shadow on the wall round it. */}
      <path d={outline} fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="3" strokeLinejoin="round" />
      <path d={outline} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth="1.2" strokeLinejoin="miter" />

      {/* The frame's inner faces down to the glass, and the dark line where the glass meets them. */}
      {reveals.map((r, i) => <path key={i} d={r.d} fill={`url(#gw-r${i})`} />)}
      <path d={glassLine} fill="none" stroke="#0b0704" strokeOpacity=".75" strokeWidth=".2" />

      {/* The members: each its own board with its own grain, rims of sky light on the arrises, a fine joint line. */}
      {members.map((m, i) => {
        const bd = boards[i];
        return (
          <g key={i}>
            <g clipPath={`url(#gw-m${i})`}>
              <g transform={board(bd)}>
                <rect x={-bd.len / 2} y={-bd.w / 2} width={bd.len} height={bd.w} fill={bd.tone} />
                <path d={bd.grain[0]} fill="#2a1a0d" opacity=".38" />
                <path d={bd.grain[1]} fill="#2a1a0d" opacity=".18" />
                <path d={bd.grain[2]} fill="#a77a4b" opacity=".2" />
                <rect x={-bd.len / 2} y={-bd.w / 2} width={bd.len} height={bd.w} fill="url(#gw-bevel)" />
              </g>
            </g>
            <polygon points={points(m.shape)} fill="none" stroke="#1a0f07" strokeOpacity=".6" strokeWidth=".12" strokeLinejoin="miter" />
          </g>
        );
      })}

      {/* The room's darkness over the whole frame. */}
      <g clipPath="url(#gw-members)">
        <rect x="-5" y="-5" width="110" height="102" fill="url(#gw-room)" />
      </g>
    </svg>
  );
}
