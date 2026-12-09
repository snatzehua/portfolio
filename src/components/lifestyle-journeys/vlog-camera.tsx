import type { ReactNode } from "react";
import c from "./vlog-camera.module.css";

/*
 * The author's Sony a6400 (author request, 7 December 2026), seen flat from the back and held upright for a vertical
 * video. Traced from a product photograph the author supplied (2048 × 1365, shown at 1070 px wide): every coordinate
 * below is in that image's pixels, landscape, and the group is turned a quarter anticlockwise (grip at the top,
 * viewfinder at the bottom left). Parts: the viewfinder with its eyecup and eye sensor, the diopter dial, the hot shoe,
 * the control and mode dials standing above the top plate, the flash and MENU buttons, the AF/MF–AEL lever, the
 * leather-grained grip, Fn, the control wheel and its centre button, playback and delete (C2), and the
 * tilting screen with the maker's name under it (the strap lugs are left off, author request), as printed on the camera. The screen's display area (x 133–645,
 * y 268–562, 16:9) is HTML laid over the drawing and holds the film (pass a <Film>), so the video stays pixel-aligned.
 *
 * Rendering (refined 7 December 2026): light comes from the upper left once upright, which is the upper right (−45°)
 * in these landscape coordinates, and the window behind adds an aurora rim to the silhouette. Buttons sit in dark
 * recesses whose far lip catches the light; the control wheel is a knurled ring with bevels, a specular arc and a
 * shaded lower lip round a recessed centre button; the dials above the top plate are ridged cylinders seen edge-on;
 * the grip end is leatherette (fine pebble under a crease grain; fixed patterns, no filters) flush with the straight
 * grip-side edge, with a sculpted thumb-rest hump (after the author's reference crop of the real camera).
 * Everything is gradients and patterns so the drawing paints once and is only ever transformed.
 */

// Landscape box x 34–1040, y 78–604; upright X = y − 78, Y = 1040 − x.
const turn = "matrix(0 -1 1 0 -78 1040)";
const hash = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
const f = (n: number) => +n.toFixed(2);
const grit = Array.from({ length: 60 }, (_, i) => ({ x: f(hash(i + 1) * 24), y: f(hash(i + 300) * 24), r: f(.4 + hash(i + 600) * .7), light: hash(i + 900) < .4 }));
const label = { fill: "#ecebe8", fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 700 } as const;

/* The light's direction in landscape degrees (SVG angles, y down): the lit side and the shaded side. */
const LIT = -45;
const SHADE = 135;
const at = (cx: number, cy: number, r: number, a: number) => [f(cx + r * Math.cos((a * Math.PI) / 180)), f(cy + r * Math.sin((a * Math.PI) / 180))];
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = at(cx, cy, r, a0), [x1, y1] = at(cx, cy, r, a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

/* Pebbled rubber: a 30-unit tile of irregular pebbles (a jittered 10 × 10 grid, slightly mixed sizes), each a shaded lump with
   its lit crown towards the light. Pebbles near an edge are repeated across it so the tile joins seamlessly. Each layer
   (shadows, bodies, crowns) is a single path of circles, so the pattern stays a handful of nodes. */
const TILE = 30;
const pebbles = Array.from({ length: 100 }, (_, i) => ({
  x: (i % 10) * 3 + 1.5 + (hash(i + 41) - .5) * 1.9,
  y: Math.floor(i / 10) * 3 + 1.5 + (hash(i + 177) - .5) * 1.9,
  r: .9 + hash(i + 313) * .45,
})).flatMap((p) => [-TILE, 0, TILE].flatMap((dx) => [-TILE, 0, TILE].map((dy) => ({ ...p, x: p.x + dx, y: p.y + dy }))))
  .filter((p) => p.x > -3 && p.x < TILE + 3 && p.y > -3 && p.y < TILE + 3);
const circles = (dx: number, dy: number, k: number) =>
  pebbles.map((p) => { const r = f(p.r * k), x = p.x + dx * p.r, y = p.y + dy * p.r; return `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0`; }).join("");
const pebbleLayers = { shadow: circles(-.4, .4, 1), body: circles(0, 0, .9), crown: circles(.32, -.32, .42) };

/* Leather grain over the fine pebble (after the author's reference crop of the a6400's back, 7 December 2026): a
   network of soft creases round irregular cells about 7 units across, from a jittered 9 × 9 grid on a 63-unit tile
   that wraps, each crease slightly bowed; each cell is a low dome with its lit side towards the light. One path per
   layer (creases, their lit lips, the domes). */
const GRAIN = 63, GN = 9, GS = GRAIN / GN;
const gp = (i: number, j: number) => {
  const k = ((i % GN) + GN) % GN + (((j % GN) + GN) % GN) * GN;
  return [i * GS + GS / 2 + (hash(k + 501) - .5) * GS * .8, j * GS + GS / 2 + (hash(k + 733) - .5) * GS * .8];
};
const grainSegs: number[][] = [];
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
  const k = i + j * GN;
  grainSegs.push([...gp(i, j), ...gp(i + 1, j), hash(k + 61)], [...gp(i, j), ...gp(i, j + 1), hash(k + 97)]);
  if (hash(k + 131) < .45) grainSegs.push(hash(k + 151) < .5 ? [...gp(i, j), ...gp(i + 1, j + 1), hash(k + 171)] : [...gp(i + 1, j), ...gp(i, j + 1), hash(k + 191)]);
}
const crease = (ox: number, oy: number) => [-GRAIN, 0, GRAIN].flatMap((dx) => [-GRAIN, 0, GRAIN].map((dy) => grainSegs.map(([x0, y0, x1, y1, h]) => {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, bow = (h - .5) * 2.2, len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const cx = mx - ((y1 - y0) / len) * bow, cy = my + ((x1 - x0) / len) * bow;
  return `M${f(x0 + dx + ox)} ${f(y0 + dy + oy)}Q${f(cx + dx + ox)} ${f(cy + dy + oy)} ${f(x1 + dx + ox)} ${f(y1 + dy + oy)}`;
}).join(""))).join("");
const domes = [-GRAIN, 0, GRAIN].flatMap((dx) => [-GRAIN, 0, GRAIN].map((dy) => Array.from({ length: GN * GN }, (_, k) => {
  const [x0, y0] = gp(k % GN, Math.floor(k / GN)), [x1, y1] = gp(k % GN + 1, Math.floor(k / GN) + 1);
  const x = (x0 + x1) / 2 + 1 + dx, y = (y0 + y1) / 2 - 1 + dy, r = 1.6 + hash(k + 271) * 1.2;
  return `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;
}).join(""))).join("");
const grainLayers = { crease: crease(0, 0), lip: crease(.7, .7), domes };

/* A dial's rim seen edge-on above the top plate: ridges bunch towards the sides as the cylinder turns away. The
   command dial (right) has heavy straight knurling under a flat top; the mode dial (left) a finer cross-hatch, as in
   the author's reference crop. */
const dialRidges = (x: number, w: number, n: number) => {
  const cx = x + w / 2, R = w / 2 - 3;
  const xs = Array.from({ length: n }, (_, i) => f(cx + R * Math.sin(((i + .5) / n - .5) * Math.PI)));
  return xs;
};
const ridgePath = (xs: number[], y0: number, y1: number) => xs.map((x) => `M${x} ${y0}V${y1}`).join("");
const dials = [
  { x: 705, y: 80, w: 138, h: 52, rx: 8, n: 34, gw: 1.5, hatch: true },
  { x: 865, y: 80, w: 122, h: 58, rx: 10, n: 24, gw: 2.6, hatch: false },
].map((d) => {
  const xs = dialRidges(d.x, d.w, d.n * 2);
  return { ...d, grooves: ridgePath(xs.filter((_, i) => i % 2 === 0), d.y + 5, 108), crests: ridgePath(xs.filter((_, i) => i % 2 === 1), d.y + 5, 108) };
});

/* A round button seated in its recess: a dark gap, the recess's far lip catching the light, a domed cap with a rim
   light towards the light, a terminator on the shaded side and a glint. */
function RoundButton({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 4.5} fill="#060607" />
      <path d={arc(x, y, r + 4.2, SHADE - 70, SHADE + 70)} fill="none" stroke="#ffffff" strokeOpacity=".13" strokeWidth="1.3" />
      <path d={arc(x, y, r + 4.2, LIT - 60, LIT + 60)} fill="none" stroke="#000" strokeOpacity=".7" strokeWidth="1.6" />
      <circle cx={x} cy={y} r={r} fill="url(#a64-btn)" stroke="#000" strokeWidth="1.2" />
      <path d={arc(x, y, r - 1.6, LIT - 55, LIT + 55)} fill="none" stroke="#ffffff" strokeOpacity=".2" strokeWidth="1.4" strokeLinecap="round" />
      <path d={arc(x, y, r - 2.4, SHADE - 60, SHADE + 60)} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx={x + r * .32} cy={y - r * .42} rx={r * .3} ry={r * .13} transform={`rotate(32 ${x + r * .32} ${y - r * .42})`} fill="#fff" opacity=".2" />
    </g>
  );
}

/* A pill button: the same recess and cap, drawn along its length. */
function PillButton({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const r = h / 2;
  return (
    <g>
      <rect x={x - 4.5} y={y - 4.5} width={w + 9} height={h + 9} rx={r + 4.5} fill="#060607" />
      <path d={`M${x + r} ${y + h + 4} H${x + w - r}`} stroke="#ffffff" strokeOpacity=".12" strokeWidth="1.3" />
      <rect x={x} y={y} width={w} height={h} rx={r} fill="url(#a64-btn)" stroke="#000" strokeWidth="1.2" />
      <path d={`M${x + r} ${y + 1.8} H${x + w - r} A${r - 1.8} ${r - 1.8} 0 0 1 ${x + w - 1.8 - r * .3} ${y + r * .55}`} fill="none" stroke="#ffffff" strokeOpacity=".18" strokeWidth="1.4" strokeLinecap="round" />
      <path d={`M${x + r} ${y + h - 2.4} H${x + w - r}`} stroke="#000" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx={x + w * .7} cy={y + h * .24} rx={w * .18} ry={h * .1} fill="#fff" opacity=".15" />
    </g>
  );
}

// The leatherette's outline (after the author's reference crop, 7 December 2026): it covers the whole grip end from just
// under the top plate to near the base and out to the body's edge; its inner boundary drops past the ⊕ mark, then sweeps
// round above DISP and the control wheel and runs down past ISO and C2. Shared by its fill, its shadow and its edges.
const grip = "M826 127 Q826 114 840 114 H1002 V600 H940 C936 520 933 430 937 380 C934 352 922 336 900 322 C872 306 848 300 837 286 C828 274 826 262 826 250 Z";
// The leatherette's boundary with the magnesium, in two parts: the edge facing the light (its lit lip) and the edges
// facing away (the curve round DISP, the wheel, ISO and C2, which steps down into a slight cast shadow).
const padLit = "M1002 114 H840 Q826 114 826 127";
const padShaded = "M826 127 V250 C826 262 828 274 837 286 C848 300 872 306 900 322 C922 336 934 352 937 380 C933 430 936 520 940 600";
// The thumb rest: a sculpted hump in the leatherette (measured from the author's reference crop). Its ridge runs from just
// below the lamp, near the grip edge, along the grip towards the wheel's end, (958, 204) → (986, 319); the narrow lit
// face lies between it and the grip edge, and the shaded fall-off spreads from it towards the wheel, widest at its far
// end. Centre and angle of the ridge in landscape units (upright: an almost level ridge rising slightly to the right).
const hump = { x: 972, y: 262, a: 76 };

export default function VlogCamera({ children, className }: { children: ReactNode; className?: string }) {
  const W = { x: 840, y: 420 }; // the control wheel's centre
  return (
    <div className={`${c.camera} ${className ?? ""}`}>
      <svg className={c.body} viewBox="0 0 526 1006" aria-hidden="true">
        <defs>
          <linearGradient id="a64-body" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2a2b2d" /><stop offset=".25" stopColor="#1c1d1f" /><stop offset="1" stopColor="#141516" />
          </linearGradient>
          <linearGradient id="a64-metal" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#e4e5e6" /><stop offset=".5" stopColor="#a9abae" /><stop offset="1" stopColor="#6c6e71" />
          </linearGradient>
          <radialGradient id="a64-evf" cx=".3" cy=".3" r=".9">
            <stop offset="0" stopColor="#4b5560" /><stop offset=".35" stopColor="#1c2127" /><stop offset="1" stopColor="#07090b" />
          </radialGradient>
          {/* Pebbled rubber for the grip: shadow below-left of each pebble, its body, and a lit crown above-right. */}
          <pattern id="a64-pebble" width={TILE} height={TILE} patternUnits="userSpaceOnUse">
            <rect width={TILE} height={TILE} fill="#0e0e10" />
            <path d={pebbleLayers.shadow} fill="#000" opacity=".85" />
            <path d={pebbleLayers.body} fill="#28292c" />
            <path d={pebbleLayers.crown} fill="#3d3e42" />
          </pattern>
          {/* The grip rolls away at the camera's edge (upright: the top) and at its far end, and lifts towards the light. */}
          <linearGradient id="a64-grip-roll" gradientUnits="userSpaceOnUse" x1="832" y1="0" x2="1002" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity=".05" /><stop offset=".55" stopColor="#fff" stopOpacity=".03" />
            <stop offset=".8" stopColor="#000" stopOpacity="0" /><stop offset=".93" stopColor="#000" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity=".6" />
          </linearGradient>
          <linearGradient id="a64-grip-end" gradientUnits="userSpaceOnUse" x1="0" y1="500" x2="0" y2="602">
            <stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" />
          </linearGradient>
          {/* Convex buttons, lit from the upper left once upright (upper right in this landscape drawing). */}
          <radialGradient id="a64-btn" cx=".5" cy=".5" r=".6" fx=".68" fy=".3">
            <stop offset="0" stopColor="#4d4f54" /><stop offset=".4" stopColor="#26282c" /><stop offset=".85" stopColor="#141517" /><stop offset="1" stopColor="#0d0e10" />
          </radialGradient>
          {/* The control wheel's face: slightly dished, so darker towards the light and lighter on the far side. */}
          <radialGradient id="a64-wheel" cx=".5" cy=".5" r=".55" fx=".38" fy=".64">
            <stop offset="0" stopColor="#2b2d30" /><stop offset=".7" stopColor="#1b1c1f" /><stop offset="1" stopColor="#0e0f11" />
          </radialGradient>
          {/* Light across round metal parts, from the lit side (upper right here) to the shaded side. */}
          <linearGradient id="a64-light" gradientUnits="objectBoundingBox" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".45" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="a64-ring" gradientUnits="objectBoundingBox" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#56585d" /><stop offset=".4" stopColor="#2a2c2f" /><stop offset=".85" stopColor="#0d0e0f" />
          </linearGradient>
          <linearGradient id="a64-bevel-in" gradientUnits="objectBoundingBox" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity=".8" /><stop offset=".55" stopColor="#000" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity=".16" />
          </linearGradient>
          {/* A dial's rim seen edge-on: a cylinder, lit towards the right of each dial (upright: the top). */}
          <linearGradient id="a64-cyl" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#0c0c0d" /><stop offset=".25" stopColor="#1e1f21" /><stop offset=".62" stopColor="#36383b" />
            <stop offset=".72" stopColor="#404246" /><stop offset=".9" stopColor="#1d1e20" /><stop offset="1" stopColor="#0a0a0b" />
          </linearGradient>
          <linearGradient id="a64-crest" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity=".02" /><stop offset=".6" stopColor="#fff" stopOpacity=".2" />
            <stop offset=".74" stopColor="#fff" stopOpacity=".34" /><stop offset="1" stopColor="#fff" stopOpacity=".03" />
          </linearGradient>
          {/* Soft sheen across the body: brighter towards the light, falling off to the far corner. */}
          <linearGradient id="a64-sheen" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".09" /><stop offset=".45" stopColor="#ffffff" stopOpacity=".02" />
            <stop offset="1" stopColor="#000" stopOpacity=".3" />
          </linearGradient>
          {/* The body's rounded sides: rolling into the light on the upper right, into shade on the lower left. */}
          <linearGradient id="a64-bevel" gradientUnits="userSpaceOnUse" x1="1002" y1="108" x2="74" y2="602">
            <stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".4" stopColor="#fff" stopOpacity=".03" />
            <stop offset=".6" stopColor="#000" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".55" />
          </linearGradient>
          {/* The window's light catching the near edges: aurora pink and green. */}
          <linearGradient id="a64-rim" x1="0" x2="1">
            <stop offset="0" stopColor="#c48ab8" /><stop offset=".6" stopColor="#c9b7d8" /><stop offset="1" stopColor="#9fd0b0" />
          </linearGradient>
          {/* The room's darkness over the camera: lighter towards the window behind its top (upright), deeper below. */}
          <linearGradient id="a64-room" gradientUnits="userSpaceOnUse" x1="1002" y1="0" x2="74" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity=".16" /><stop offset=".55" stopColor="#000" stopOpacity=".26" /><stop offset="1" stopColor="#000" stopOpacity=".36" />
          </linearGradient>
          <linearGradient id="a64-rim-side" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#9fd0b0" /><stop offset="1" stopColor="#c48ab8" />
          </linearGradient>
          {/* Fine matte texture of the magnesium body: a fixed scatter of specks. */}
          <pattern id="a64-matte" width="24" height="24" patternUnits="userSpaceOnUse">
            {grit.map((g, i) => <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={g.light ? "#ffffff" : "#000"} opacity={g.light ? .07 : .25} />)}
          </pattern>
          <clipPath id="a64-clip"><rect x="74" y="108" width="928" height="494" rx="14" /></clipPath>
          <clipPath id="a64-grip-clip"><path d={grip} /></clipPath>
          {/* Leather grain: soft creases with a lit lip on their far side, and low domes between them. */}
          <pattern id="a64-leather" width={GRAIN} height={GRAIN} patternUnits="userSpaceOnUse">
            <path d={grainLayers.domes} fill="#fff" opacity=".055" />
            <path d={grainLayers.lip} fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth=".9" />
            <path d={grainLayers.crease} fill="none" stroke="#000" strokeOpacity=".6" strokeWidth="1.1" />
          </pattern>
          {/* The thumb rest's hump: a lit upper face above the ridge and a shaded fall-off below it, each fading out to
              its edges (radial gradients on rotated ellipses, so there are no hard edges). */}
          <radialGradient id="a64-hump-lit" cx=".5" cy=".5" r=".5" fx=".5" fy=".95">
            <stop offset="0" stopColor="#fff" stopOpacity=".15" /><stop offset=".55" stopColor="#fff" stopOpacity=".07" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="a64-hump-shade" cx=".5" cy=".5" r=".5" fx=".5" fy=".22">
            <stop offset="0" stopColor="#000" stopOpacity=".7" /><stop offset=".5" stopColor="#000" stopOpacity=".38" /><stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="a64-swell">
            <stop offset="0" stopColor="#fff" stopOpacity=".07" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          {/* The control wheel's centre button: spun metal, a flat disc with the brushed sheen of its turning. */}
          <radialGradient id="a64-spun" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#4c4e52" /><stop offset=".75" stopColor="#323437" /><stop offset="1" stopColor="#1e1f22" />
          </radialGradient>
        </defs>
        <g transform={turn}>
          {/* The dials above the top plate (control dial, mode dial): ridged cylinders seen edge-on, with their top
              faces as a thin lit cap. Then the hot shoe. */}
          {dials.map((d) => (
            <g key={d.x}>
              <rect x={d.x} y={d.y} width={d.w} height={d.h} rx={d.rx} fill="url(#a64-cyl)" stroke="#000" strokeWidth="1.5" />
              <path d={d.grooves} stroke="#000" strokeOpacity=".75" strokeWidth={d.gw} />
              {d.hatch && <path d={[87, 92, 97, 102].map((y) => `M${d.x + 2} ${y}H${d.x + d.w - 2}`).join("")} stroke="#000" strokeOpacity=".55" strokeWidth="1.6" />}
              <path d={d.crests} stroke="url(#a64-crest)" strokeWidth="1.1" />
              <rect x={d.x + 3} y={d.y + 1.5} width={d.w - 6} height="4" rx="2" fill="#5a5c60" opacity=".55" />
              <path d={`M${d.x + d.rx} ${d.y + 1.2} H${d.x + d.w - d.rx}`} stroke="#fff" strokeOpacity=".22" strokeWidth="1" />
            </g>
          ))}
          <rect x="312" y="84" width="160" height="34" rx="6" fill="#161718" stroke="#000" strokeWidth="1.5" />
          <rect x="324" y="94" width="136" height="12" rx="2" fill="url(#a64-metal)" opacity=".75" />
          <path d="M326 95.5 H458" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
          {[350, 392, 434].map((x) => <rect key={x} x={x} y="97" width="3" height="7" fill="#000" opacity=".35" />)}

          {/* The body. */}
          <rect x="74" y="108" width="928" height="494" rx="14" fill="url(#a64-body)" />
          <rect x="74" y="108" width="928" height="494" rx="14" fill="url(#a64-matte)" />
          <rect x="74" y="108" width="928" height="494" rx="14" fill="url(#a64-sheen)" />
          {/* Edges: the body's rounded sides roll into the light at the top and grip ends (upright: the left and top) and
              into shade on the others; a crisp highlight, the aurora rim from the window behind, and a dark outline. */}
          <g clipPath="url(#a64-clip)" fill="none">
            <rect x="74" y="108" width="928" height="494" rx="14" stroke="url(#a64-bevel)" strokeWidth="16" />
            <path d="M74 118 Q74 108 88 108 H988 Q1002 108 1002 122 V590" stroke="#ffffff2e" strokeWidth="3" />
            <path d="M80 112 H990" stroke="url(#a64-rim)" strokeOpacity=".4" strokeWidth="2.2" />
            <path d="M1002 590 Q1002 602 988 602 H88 Q74 602 74 588" stroke="#000" strokeOpacity=".6" strokeWidth="5" />
            <path d="M84 600 H930 M76 130 V590" stroke="url(#a64-rim)" strokeOpacity=".12" strokeWidth="1.4" />
          </g>
          <rect x="74.5" y="108.5" width="927" height="493" rx="13.5" fill="none" stroke="#000" strokeOpacity=".8" strokeWidth="1.2" />
          {/* The seam where the top cover meets the back, between the viewfinder and the grip. */}
          <path d="M288 126.5 H828" stroke="#000" strokeOpacity=".55" strokeWidth="1.3" />
          <path d="M288 128.2 H828" stroke="#fff" strokeOpacity=".06" strokeWidth="1" />

          {/* The raised panel behind the flash and MENU buttons, with its lit upper edge and shaded lower one. */}
          <path d="M290 132 H760 Q770 132 770 142 V214 Q770 222 760 222 H290 Z" fill="#1f2022" stroke="#0a0a0b" strokeWidth="2" />
          <path d="M292 134 H758 Q767.5 134 767.5 143 V212" fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth="1.4" />
          <path d="M292 219.5 H758" stroke="#000" strokeOpacity=".5" strokeWidth="2" />

          {/* The grip end, after the author's reference crop: leatherette over the whole end, flush with the body's
              straight grip-side edge (no bulge from the back), standing a little proud of the magnesium. A slight cast
              shadow below its curved boundary, the leather grain, its roll into the body's rounded edges, then the
              thumb rest: a sculpted hump whose ridge runs diagonally from the upper right towards the lower left, with a
              lit upper face and a shaded fall-off below. A crisp seam and lit lip trace the boundary. */}
          <g clipPath="url(#a64-clip)">
            <path d={grip} fill="#000" opacity=".22" transform="translate(-4 4)" />
            <path d={grip} fill="#000" opacity=".45" transform="translate(-1.6 1.6)" />
            <path d={grip} fill="url(#a64-pebble)" />
            <path d={grip} fill="url(#a64-leather)" />
            <path d={grip} fill="url(#a64-grip-roll)" />
            <path d={grip} fill="url(#a64-grip-end)" />
            <g clipPath="url(#a64-grip-clip)" fill="none">
              <path d={padShaded} stroke="#000" strokeOpacity=".22" strokeWidth="14" />
              <path d={padShaded} stroke="#000" strokeOpacity=".3" strokeWidth="5" />
              <path d={padLit} stroke="#fff" strokeOpacity=".05" strokeWidth="12" />
              <g transform={`rotate(${hump.a} ${hump.x} ${hump.y})`}>
                <ellipse cx={hump.x + 20} cy={hump.y - 22} rx="110" ry="24" fill="url(#a64-hump-lit)" />
                <ellipse cx={hump.x + 16} cy={hump.y + 36} rx="80" ry="40" fill="url(#a64-hump-shade)" />
                <ellipse cx={hump.x} cy={hump.y - 2} rx="62" ry="5" fill="url(#a64-swell)" />
              </g>
              <path d={padLit} stroke="#fff" strokeOpacity=".16" strokeWidth="3" />
              <path d="M1000 122 V596" stroke="url(#a64-rim-side)" strokeOpacity=".3" strokeWidth="3" />
            </g>
          </g>
          <path d={padShaded} fill="none" stroke="#000" strokeOpacity=".9" strokeWidth="1.5" />
          <path d={padLit} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.1" />
          <path d="M1001.4 124 V588" stroke="#000" strokeOpacity=".8" strokeWidth="1.2" />
          {/* The lamp near the top right of the leatherette, close to the grip edge, in its dark round window. */}
          <ellipse cx="980" cy="178" rx="15" ry="14" fill="#050506" />
          <path d={arc(980, 178, 13.6, SHADE - 70, SHADE + 70)} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.4" />
          <path d={arc(980, 178, 11, LIT - 40, LIT + 40)} fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="980" cy="178" r="8.5" fill="#1a0f0c" />
          <circle cx="980" cy="178" r="4.2" fill="#c2481a" /><circle cx="978.6" cy="176.6" r="1.6" fill="#f09a63" opacity=".8" />

          {/* The viewfinder: eyecup, glass, eye sensor; the diopter dial beside it. */}
          <rect x="84" y="90" width="202" height="134" rx="18" fill="#101112" stroke="#000" strokeWidth="3" />
          <rect x="88" y="94" width="194" height="126" rx="15" fill="url(#a64-pebble)" opacity=".3" />
          <path d="M100 93.5 H268 Q282.5 93.5 282.5 108 V206" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1.6" />
          <path d="M88 206 Q88 220.5 102 220.5 H268" fill="none" stroke="#000" strokeOpacity=".6" strokeWidth="2.4" />
          <rect x="120" y="112" width="116" height="82" rx="8" fill="#050506" />
          <rect x="124" y="116" width="108" height="74" rx="6" fill="url(#a64-evf)" />
          <circle cx="171" cy="149" r="8" fill="#9fb2c8" opacity=".55" /><circle cx="192" cy="160" r="4" fill="#79c08e" opacity=".5" />
          <rect x="246" y="128" width="22" height="58" rx="6" fill="#0a0b0c" stroke="#2a2b2e" strokeWidth="2" />
          <circle cx="322" cy="185" r="30" fill="#060607" />
          <path d={arc(322, 185, 29.5, SHADE - 70, SHADE + 70)} fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1.2" />
          <circle cx="322" cy="185" r="26" fill="url(#a64-ring)" stroke="#000" strokeWidth="1.2" />
          <circle cx="322" cy="185" r="23" fill="none" stroke="#000" strokeOpacity=".7" strokeWidth="5" strokeDasharray="1.4 1.6" />
          <circle cx="322" cy="185" r="23" fill="none" stroke="url(#a64-light)" strokeWidth="5" strokeDasharray=".8 2.2" strokeDashoffset="-1.6" />
          <circle cx="322" cy="185" r="19" fill="url(#a64-wheel)" stroke="#000" strokeWidth="1" />
          <path d={arc(322, 185, 24.6, LIT - 45, LIT + 45)} fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="1.4" strokeLinecap="round" />

          {/* Flash and MENU buttons. */}
          <PillButton x={498} y={170} w={80} h={38} />
          <path d="M541 177 L532 192 H540 L535 202 L546 186 H538 Z" fill="#ecebe8" />
          <PillButton x={603} y={170} w={76} h={38} />
          <text x="641" y="196" textAnchor="middle" fontSize="17" {...label}>MENU</text>

          {/* The AF/MF–AEL lever round the AEL button, with its labels and the zoom mark. */}
          <path d="M730 172 Q740 158 762 158 L776 162 L770 206 Q744 206 730 192 Z" fill="#232427" stroke="#000" strokeWidth="2" />
          <path d="M733 170 Q742 160.5 762 160.5 L773 163.5" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="1.4" />
          <path d="M732 191 Q745 203.5 768 203.5" fill="none" stroke="#000" strokeOpacity=".6" strokeWidth="2.2" />
          <rect x="722" y="176" width="16" height="9" rx="3" fill="#d9d9d6" />
          <RoundButton x={782} y={186} r={26} />
          <text x="704" y="158" fontSize="17" {...label}>AF/MF</text>
          <text x="690" y="218" fontSize="17" {...label}>AEL</text>
          <circle cx="808" cy="236" r="7" fill="none" stroke="#ecebe8" strokeWidth="2.2" />
          <path d="M813 241 L819 247 M804 236 H812 M808 232 V240" stroke="#ecebe8" strokeWidth="2" />

          {/* Fn, the control wheel with its knurled ring and centre button, playback and delete (C2), and their marks. */}
          <RoundButton x={787} y={296} r={25} />
          <text x="787" y="303" textAnchor="middle" fontSize="18" {...label}>Fn</text>

          {/* The control wheel, after the author's reference crop: a thick, coarsely knurled ring (64 deep ridges between
              r 49 and 67, notched at its rim) in a dark gap, with its recess's lit far lip, outer bevel, a specular arc
              towards the light and a shaded lower lip; inside, a smooth dark collar and the recessed centre button with a
              brushed, spun-metal sheen. */}
          <circle cx={W.x} cy={W.y} r="69.6" fill="#050506" />
          <path d={arc(W.x, W.y, 69.1, SHADE - 75, SHADE + 75)} fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="1.3" />
          <circle cx={W.x} cy={W.y} r="67" fill="url(#a64-ring)" />
          <circle cx={W.x} cy={W.y} r="58" fill="none" stroke="#000" strokeOpacity=".8" strokeWidth="17" strokeDasharray="2.5 3.194" />
          <circle cx={W.x} cy={W.y} r="58" fill="none" stroke="url(#a64-light)" strokeOpacity=".75" strokeWidth="17" strokeDasharray="1.1 4.594" strokeDashoffset="-3.3" />
          <circle cx={W.x} cy={W.y} r="66.2" fill="none" stroke="#050506" strokeWidth="1.8" strokeDasharray="2.9 3.6" />
          <circle cx={W.x} cy={W.y} r="66.4" fill="none" stroke="url(#a64-light)" strokeWidth="1" />
          <path d={arc(W.x, W.y, 60, LIT - 36, LIT + 36)} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="12" />
          <path d={arc(W.x, W.y, 64, LIT - 16, LIT + 16)} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
          <path d={arc(W.x, W.y, 60, SHADE - 65, SHADE + 65)} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="14" />
          <circle cx={W.x} cy={W.y} r="49" fill="url(#a64-wheel)" />
          <circle cx={W.x} cy={W.y} r="49" fill="none" stroke="url(#a64-bevel-in)" strokeWidth="2.4" />
          <circle cx={W.x} cy={W.y} r="39.5" fill="#050506" />
          <path d={arc(W.x, W.y, 39, SHADE - 70, SHADE + 70)} fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1.2" />
          <circle cx={W.x} cy={W.y} r="36" fill="url(#a64-spun)" stroke="#000" strokeWidth="1.2" />
          <path d={`M${W.x} ${W.y}L${at(W.x, W.y, 34, LIT + 76).join(" ")}A34 34 0 0 1 ${at(W.x, W.y, 34, LIT + 104).join(" ")}ZM${W.x} ${W.y}L${at(W.x, W.y, 34, SHADE + 76).join(" ")}A34 34 0 0 1 ${at(W.x, W.y, 34, SHADE + 104).join(" ")}Z`} fill="#000" opacity=".22" />
          <path d={`M${W.x} ${W.y}L${at(W.x, W.y, 34, LIT - 14).join(" ")}A34 34 0 0 1 ${at(W.x, W.y, 34, LIT + 14).join(" ")}ZM${W.x} ${W.y}L${at(W.x, W.y, 34, SHADE - 14).join(" ")}A34 34 0 0 1 ${at(W.x, W.y, 34, SHADE + 14).join(" ")}Z`} fill="#fff" opacity=".12" />
          {[8, 15, 22, 29].map((r) => <circle key={r} cx={W.x} cy={W.y} r={r} fill="none" stroke="#fff" strokeOpacity=".025" strokeWidth="1" />)}
          <path d={arc(W.x, W.y, 34.2, LIT - 55, LIT + 55)} fill="none" stroke="#fff" strokeOpacity=".2" strokeWidth="1.5" strokeLinecap="round" />
          <path d={arc(W.x, W.y, 33, SHADE - 60, SHADE + 60)} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx={W.x + 11.5} cy={W.y - 15} rx="11" ry="4.6" transform={`rotate(32 ${W.x + 11.5} ${W.y - 15})`} fill="#fff" opacity=".16" />

          <text x="838" y="344" textAnchor="middle" fontSize="17" {...label}>DISP</text>
          <text x="926" y="426" textAnchor="middle" fontSize="17" {...label}>ISO</text>
          <circle cx="757" cy="405" r="8" fill="none" stroke="#ecebe8" strokeWidth="2" />
          <rect x="746" y="427" width="15" height="11" fill="none" stroke="#ecebe8" strokeWidth="2" />
          {/* Exposure compensation (±) and the drive-mode chequer, printed as solid tiles. */}
          <rect x="813" y="490" width="17" height="15" fill="#ecebe8" />
          <path d="M814.5 503.5 L828.5 491.5 M816 495 h5 M818.5 492.5 v5 M823 501 h5" stroke="#1a1b1d" strokeWidth="1.5" />
          <rect x="844" y="490" width="17" height="15" fill="#ecebe8" />
          <path d="M846 492h4v3.5h-4zM854 492h4v3.5h-4zM850 495.5h4v3.5h-4zM846 499h4v3.5h-4zM854 499h4v3.5h-4z" fill="#1a1b1d" />
          <path d="M748 330 h10 v14 h-10 M742 336 l6 -5 v10 z" fill="none" stroke="#ecebe8" strokeWidth="2" />
          <RoundButton x={785} y={540} r={28} />
          <rect x="772" y="529" width="26" height="22" rx="2" fill="none" stroke="#ecebe8" strokeWidth="2.4" />
          <path d="M781 534 L792 540 L781 546 Z" fill="#ecebe8" />
          <RoundButton x={880} y={540} r={28} />
          <path d="M870 532 H890 M876 532 V528 H884 V532 M872 534 L874 553 H886 L888 534" fill="none" stroke="#ecebe8" strokeWidth="2.4" />
          <text x="905" y="521" fontSize="18" {...label}>C<tspan fontSize="13" dy="4">2</tspan></text>

          {/* The tilting screen: its frame (lit on the upper edge, shaded below), the black glass and the maker's name
              printed below the display. */}
          <rect x="100" y="230" width="638" height="370" rx="12" fill="#0d0e0f" stroke="#000" strokeWidth="3" />
          <path d="M101.5 590 V242 Q101.5 231.5 112 231.5 H726 Q736.5 231.5 736.5 242 V590" fill="none" stroke="#fff" strokeOpacity=".09" strokeWidth="1.4" />
          <rect x="106" y="238" width="626" height="356" rx="8" fill="#050607" />
          <path d="M108 590 V246 Q108 240 114 240 H724 Q730 240 730 246" fill="none" stroke="#ffffff1f" strokeWidth="1.6" />
          <rect x="133" y="268" width="512" height="294" fill="#000" />
          <text x="408" y="585" textAnchor="middle" fontSize="19" letterSpacing="2.5" fill="#d9d8d4" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700">SONY</text>

          {/* The room's light (9 December 2026, author request: blend it into the scene, lightly): the camera is held up
              in front of the window at night, so the face towards you is a little darker than a product shot, more so
              away from the window (upright: lower down), and the aurora behind still rims its edges. The film's screen
              is HTML above the drawing, so it keeps its own light. */}
          <g fill="url(#a64-room)">
            <rect x="74" y="108" width="928" height="494" rx="14" />
            {dials.map((d) => <rect key={d.x} x={d.x} y={d.y} width={d.w} height={d.h} rx={d.rx} />)}
            <rect x="312" y="84" width="160" height="34" rx="6" />
          </g>
          <g clipPath="url(#a64-clip)" fill="none">
            <path d="M80 112 H990" stroke="url(#a64-rim)" strokeOpacity=".32" strokeWidth="2.2" />
            <path d="M1000 122 V596" stroke="url(#a64-rim-side)" strokeOpacity=".24" strokeWidth="3" />
          </g>
        </g>
      </svg>
      <div className={c.screen}>
        {children}
        <span className={c.glass} aria-hidden="true" />
      </div>
    </div>
  );
}
