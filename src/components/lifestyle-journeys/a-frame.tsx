/*
 * The A-frame of the Norway cabin (norway-scene.tsx): the pair of rafters round the gable, the tie beam behind the window's
 * transom, and the roof's underside lined with boards that run the length of the cabin, parallel to the floor, from the
 * rafters back towards the viewer (author request, 9 December 2026: the cabin is a long triangle, so its two roof slopes
 * carry on from the A towards you). Drawn once as a static SVG; nothing here moves.
 *
 * Units are the window's (a hundredth of its width, --u in norway.module.css) with the origin at the rafters' apex, which
 * stands GAP above the window's apex. The eye, and so the vanishing point, is half way up the window (GAP + 50 below the
 * apex); the floor line is the window's foot (GAP + 92 below). The rafters are deeper than the window's own frame, which
 * sits tight under them. Every line parallel to the A is the A scaled about the eye, so one
 * number (its scale, m) places it: m > 1 lies nearer the viewer, m < 1 further in. The ceiling boards are equal widths
 * along the rafters, and their joints are the rays from the eye through those points, so they stay equal in depth.
 *
 * Light: the room has none of its own (author request, 7 December 2026). The room's shade (norway.module.css) stops at
 * the rafters, so the drawing carries its own darkness. The ceiling has the same shade as the room (a lighter version was
 * too bright; author request, 9 December 2026), deepening further as it comes towards you. The rafters have a lighter
 * one, so the timber reads: dim faces with a faint rim on the arris facing the window; their undersides catch a little
 * more from the floor. The aurora's colour (.spill) lies over all of it.
 */

type Pt = [number, number];

const S = .84; // the roof's slope (42 down for every 50 across), parallel to the window's heads
const GAP = 10; // from the rafters' apex down to the window's (--ay in norway.module.css)
const VY = GAP + 50; // the eye: the vanishing point straight below the apex
const FLOOR = GAP + 92;
const RAFTER = GAP - 3; // the rafters' face, measured vertically, down to the window frame's outer edge (about 21 cm deep)
const BREADTH = .975; // their undersides reach the gable wall at this scale (about 12 cm thick, 5 m from the eye)
const BOARD = 3.3; // a ceiling board's width along the rafter (about 13 cm)
const GROOVE = .2; // the V-groove between boards
const FAR = 14; // how far towards the viewer the ceiling is drawn: past the corner of every screen

const LEN = Math.hypot(1, S);
const FOOT = (FLOOR * LEN) / S; // the outer edge's length from the apex to the floor
const at = (h: number) => 1 - h / VY; // the scale of the line parallel to the A, h below it at the apex
const INNER = at(RAFTER);
const WALL = INNER * BREADTH;

/** The point a along the A's outer edge on one side (−1 left, 1 right), on the parallel line at scale m. */
const pt = (side: number, a: number, m = 1): Pt => [(side * a * m) / LEN, VY + m * ((a * S) / LEN - VY)];
const f = (n: number) => +n.toFixed(2);
const poly = (points: Pt[]) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;
/** A band along the A on one side, between scales m0 and m1, from a0 to a1 along it. */
const band = (side: number, m0: number, m1: number, a0 = 0, a1 = FOOT + 80) => poly([pt(side, a0, m0), pt(side, a1, m0), pt(side, a1, m1), pt(side, a0, m1)]);
/** A strip of ceiling between a0 and a1 along the A, from scale m0 out to m1, its sides running to the eye. */
const strip = (side: number, a0: number, a1: number, m0 = 1, m1 = FAR) => poly([pt(side, a0, m0), pt(side, a1, m0), pt(side, a1, m1), pt(side, a0, m1)]);

const hash = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** A gradient whose bands run parallel to the A on one side: offsets are given as scales m. */
const across = (side: number, m0: number, m1: number) => {
  const foot = (VY * S) / LEN; // the eye's perpendicular foot on the A, measured along it
  const [x0, y0] = pt(side, foot, m0), [x1, y1] = pt(side, foot, m1);
  return { gradientUnits: "userSpaceOnUse" as const, x1: f(x0), y1: f(y0), x2: f(x1), y2: f(y1) };
};
const stops = (m0: number, m1: number, list: [number, string, number][]) =>
  list.map(([m, color, opacity], i) => <stop key={i} offset={f((m - m0) / (m1 - m0) * 100) / 100} stopColor={color} stopOpacity={opacity} />);

// The ceiling: per board a tone, its grain streaks, the odd butt joint and knot. Grouped into one path per layer.
const tones = ["#3f2915", "#46301a", "#3a2512", "#4b331c", "#412b16", "#36220f", "#4e3620"];
const boards = Math.ceil(FOOT / BOARD);
const ceiling = [-1, 1].map((side) => {
  const tone: string[] = tones.map(() => "");
  let grooves = "", lips = "", dark = "", faint = "", light = "", butts = "";
  const knots: { c: Pt; angle: number; rx: number; ry: number }[] = [];
  for (let k = 0; k < boards; k++) {
    const seed = k * 7.3 + (side > 0 ? 500 : 0);
    const a0 = k * BOARD, a1 = Math.min(FOOT, a0 + BOARD);
    tone[Math.floor(hash(seed) * tones.length)] += strip(side, a0, a1);
    if (a1 < FOOT) {
      grooves += strip(side, a1 - GROOVE / 2, a1 + GROOVE / 2);
      lips += strip(side, a1 - GROOVE / 2 - .16, a1 - GROOVE / 2);
    }
    // Grain: long streaks along the board, running back to the eye like the board itself.
    for (let g = 0; g < 7; g++) {
      const s = seed * 3.1 + g * 11.7;
      const c = a0 + (.08 + hash(s) * .84) * (a1 - a0), w = .03 + hash(s + 1) * .07;
      const m0 = 1 + hash(s + 2) ** 1.6 * 5, m1 = m0 * (1.15 + hash(s + 3) * .7);
      const path = strip(side, c - w, c + w, m0, m1);
      if (hash(s + 4) < .62) { if (hash(s + 5) < .5) dark += path; else faint += path; } else light += path;
    }
    // Boards come in lengths: a butt joint across some of them, staggered.
    if (hash(seed + 9) < .55) {
      const m = 1.3 + hash(seed + 10) * 3.2;
      butts += strip(side, a0, a1, m, m * 1.004);
    }
    if (hash(seed + 20) < .14) {
      const m = 1.15 + hash(seed + 21) * 2.2;
      const c = pt(side, (a0 + a1) / 2, m);
      knots.push({ c, angle: (Math.atan2(c[1] - VY, c[0]) * 180) / Math.PI, rx: .55 * m * m, ry: .42 * m });
    }
  }
  return { side, tone, grooves, lips, dark, faint, light, butts, knots };
});

// Pine grain for the rafters and the tie, in a 37-long tile laid along each timber (as in gable-window.tsx).
const streaks = Array.from({ length: 24 }, (_, i) => ({
  y: f(hash(i + 3) * 6), w: +(.04 + hash(i + 40) * .13).toFixed(3), o: f(.12 + hash(i + 80) * .32), dark: hash(i + 120) < .7,
  x: +(hash(i + 160) * 37).toFixed(1), l: +(10 + hash(i + 200) * 27).toFixed(1),
}));
const slope = (Math.atan2(S, 1) * 180) / Math.PI;

/** A drying check: a thin split along a rafter's face, widest in its middle. */
const check = (side: number, a0: number, a1: number, h: number, w: number) => {
  const m = at(h), n = 8;
  const edge = (sign: number) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, half = w * Math.sin(Math.PI * t) ** .7;
    return pt(side, a0 + (a1 - a0) * t, m + (sign * half) / VY);
  });
  return poly([...edge(1), ...edge(-1).reverse()]);
};
const checks = [check(-1, 24, 61, 2.3, .13), check(-1, 88, 118, 3.1, .1), check(1, 15, 43, 2.8, .1), check(1, 70, 112, 2.1, .14)].join("");

// The tie beam, between the rafters' inner edges, its centre on the window's transom.
const TIE = [GAP + 39.6, GAP + 44.4];
const tieEnd = (y: number) => (y - RAFTER) / S;
const tie = poly([[-tieEnd(TIE[0]), TIE[0]], [tieEnd(TIE[0]), TIE[0]], [tieEnd(TIE[1]), TIE[1]], [-tieEnd(TIE[1]), TIE[1]]]);

export default function AFrame({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-260 -160 520 270" aria-hidden="true">
      <defs>
        {[-1, 1].map((side) => (
          <pattern key={side} id={`af-grain${side}`} width="37" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(${f(side < 0 ? 180 - slope : slope)})`}>
            <rect width="37" height="6" fill="#4d331c" />
            {[0, -37].flatMap((dx) => streaks.map((s, i) => (
              <rect key={`${dx}${i}`} x={s.x + dx} y={s.y} width={s.l} height={s.w} fill={s.dark ? "#24160a" : "#9c7246"} opacity={s.o} />
            )))}
          </pattern>
        ))}
        <pattern id="af-grain-tie" width="37" height="6" patternUnits="userSpaceOnUse" y={TIE[0]}>
          <rect width="37" height="6" fill="#4d331c" />
          {streaks.map((s, i) => <rect key={i} x={s.x} y={s.y} width={s.l} height={s.w} fill={s.dark ? "#24160a" : "#9c7246"} opacity={s.o} />)}
        </pattern>
        {[-1, 1].map((side) => (
          <g key={side}>
            {/* The ceiling dims as it comes towards you, away from the window; darker still in the corner against the rafter. */}
            <linearGradient id={`af-depth${side}`} {...across(side, 1, 6)}>
              {stops(1, 6, [[1, "#000", .08], [1.25, "#000", .26], [1.6, "#000", .44], [2.2, "#000", .6], [3.4, "#000", .74], [6, "#000", .84]])}
            </linearGradient>
            <linearGradient id={`af-corner${side}`} {...across(side, 1, 1.07)}>
              {stops(1, 1.07, [[1, "#000", .62], [1.02, "#000", .3], [1.07, "#000", 0]])}
            </linearGradient>
            {/* The rafter's face: shadowed under the ceiling, a little lighter towards the arris facing the window. */}
            <linearGradient id={`af-face${side}`} {...across(side, INNER, 1)}>
              {stops(INNER, 1, [[INNER, "#e9dcc8", .1], [INNER + .004, "#e9dcc8", .03], [INNER + .02, "#000", .2], [.985, "#000", .42], [1, "#000", .7]])}
            </linearGradient>
            {/* Its underside, receding to the wall: lit a little from the floor below, darker at the wall. */}
            <linearGradient id={`af-soffit${side}`} {...across(side, WALL, INNER)}>
              {stops(WALL, INNER, [[WALL, "#120b05", 1], [WALL + .003, "#241709", 1], [INNER, "#3a2614", 1]])}
            </linearGradient>
            <linearGradient id={`af-wall${side}`} {...across(side, WALL - .05, WALL)}>
              {stops(WALL - .05, WALL, [[WALL - .05, "#000", 0], [WALL - .015, "#000", .35], [WALL, "#000", .7]])}
            </linearGradient>
          </g>
        ))}
        {/* The room's shade (.shade in norway.module.css, which stops at the rafters), repeated for the ceiling so it falls
            as dark as before (author request, 9 December 2026): an ellipse 86 × 74 round the window's middle. */}
        <radialGradient id="af-shade" gradientUnits="userSpaceOnUse" cx="0" cy={GAP + 52} r="86" gradientTransform={`translate(0 ${GAP + 52}) scale(1 ${74 / 86}) translate(0 ${-GAP - 52})`}>
          <stop offset="0" stopColor="#000" stopOpacity=".24" />
          <stop offset=".55" stopColor="#000" stopOpacity=".66" />
          <stop offset=".9" stopColor="#000" stopOpacity=".93" />
          <stop offset="1" stopColor="#000" stopOpacity=".98" />
        </radialGradient>
        {/* A lighter darkness for the rafters, so the timber still reads: lightest by the window. */}
        <radialGradient id="af-room" gradientUnits="userSpaceOnUse" cx="0" cy={GAP + 52} r="90" gradientTransform={`translate(0 ${GAP + 52}) scale(1 .9) translate(0 ${-GAP - 52})`}>
          <stop offset="0" stopColor="#000" stopOpacity=".2" />
          <stop offset=".5" stopColor="#000" stopOpacity=".4" />
          <stop offset=".85" stopColor="#000" stopOpacity=".72" />
          <stop offset="1" stopColor="#000" stopOpacity=".9" />
        </radialGradient>
        <linearGradient id="af-tie" x1="0" x2="0" y1={TIE[0]} y2={TIE[1]} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#e9dcc8" stopOpacity=".12" />
          <stop offset=".05" stopColor="#000" stopOpacity=".15" />
          <stop offset=".8" stopColor="#000" stopOpacity=".35" />
          <stop offset="1" stopColor="#000" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id="af-tie-shadow" x1="0" x2="0" y1={TIE[1]} y2={TIE[1] + 3} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" stopOpacity=".7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <clipPath id="af-above-floor"><rect x="-260" y="-160" width="520" height={160 + FLOOR} /></clipPath>
      </defs>

      {/* The roof's underside: boards running back from the rafters towards the viewer, meeting at the ridge. */}
      {ceiling.map(({ side, tone, grooves, lips, dark, faint, light, butts, knots }) => (
        <g key={side}>
          {tone.map((d, i) => d ? <path key={i} d={d} fill={tones[i]} /> : null)}
          <path d={light} fill="#b08452" opacity=".1" />
          <path d={faint} fill="#1c1108" opacity=".18" />
          <path d={dark} fill="#1c1108" opacity=".34" />
          {knots.map(({ c, angle, rx, ry }, i) => (
            <ellipse key={i} cx={f(c[0])} cy={f(c[1])} rx={f(rx)} ry={f(ry)} transform={`rotate(${f(angle)} ${f(c[0])} ${f(c[1])})`} fill="#1f1209" opacity=".55" />
          ))}
          <path d={butts} fill="#0c0703" opacity=".75" />
          <path d={lips} fill="#c9a274" opacity=".1" />
          <path d={grooves} fill="#0a0603" opacity=".85" />
          <path d={strip(side, 0, FOOT)} fill={`url(#af-depth${side})`} />
          <path d={strip(side, 0, FOOT, 1, 1.07)} fill={`url(#af-corner${side})`} />
        </g>
      ))}
      {/* The ridge board, where the two slopes meet above the apex. */}
      <path d={poly([pt(-1, 1.4), [0, 0], pt(1, 1.4), pt(1, 1.4, FAR), pt(-1, 1.4, FAR)])} fill="#24170b" />
      <path d={strip(-1, 1.25, 1.4) + strip(1, 1.25, 1.4)} fill="#0a0603" opacity=".8" />

      <g clipPath="url(#af-above-floor)">
        {/* The wall's shadow under the rafters, and the tie beam's. */}
        {[-1, 1].map((side) => <path key={side} d={band(side, WALL - .05, WALL)} fill={`url(#af-wall${side})`} />)}
        <rect x={-tieEnd(TIE[1])} y={TIE[1]} width={2 * tieEnd(TIE[1])} height="3" fill="url(#af-tie-shadow)" />
        {/* The tie beam: grain along it, a faint lit top arris, darker below. */}
        <path d={tie} fill="url(#af-grain-tie)" />
        <path d={tie} fill="url(#af-tie)" />

        {/* The rafters: their undersides receding to the wall, then their faces, joined at the apex with a plumb cut. */}
        {[-1, 1].map((side) => (
          <g key={side}>
            <path d={band(side, WALL, INNER)} fill={`url(#af-soffit${side})`} />
            <path d={band(side, INNER, 1)} fill={`url(#af-grain${side})`} />
            <path d={band(side, INNER, 1)} fill={`url(#af-face${side})`} />
            <path d={band(side, .9995, 1)} fill="#080502" opacity=".85" />
          </g>
        ))}
        <path d={checks} fill="#0b0603" opacity=".8" />
        <path d={`M-.07 0L.07 0L.07 ${RAFTER}L-.07 ${RAFTER}Z`} fill="#080502" opacity=".9" />
        {/* Through-bolts at the apex joint: square washers and nuts, one pair each side of the plumb cut. */}
        {[-1, 1].flatMap((side) => [3.2, 9.4].map((a) => {
          const [x, y] = pt(side, a, at(RAFTER / 2));
          return (
            <g key={`${side}${a}`} transform={`translate(${f(x)} ${f(y)}) rotate(${f(side * slope)})`}>
              <rect x="-.9" y="-.9" width="1.8" height="1.8" rx=".14" fill="#1b1714" />
              <rect x="-.9" y="-.9" width="1.8" height=".24" fill="#8d8478" opacity=".25" />
              <circle r=".5" fill="#26211d" />
              <circle cx="-.14" cy="-.16" r=".18" fill="#a59a8c" opacity=".22" />
            </g>
          );
        }))}
      </g>
      {/* The room's darkness: the shade over the ceiling and the ridge, the lighter one over the rafters (the gable wall
          has .shade in norway.module.css). */}
      <path d={strip(-1, 0, FOOT + 20, 1, FAR) + strip(1, 0, FOOT + 20, 1, FAR)} fill="url(#af-shade)" />
      <path d={band(-1, WALL, 1) + band(1, WALL, 1)} fill="url(#af-room)" clipPath="url(#af-above-floor)" />
    </svg>
  );
}
