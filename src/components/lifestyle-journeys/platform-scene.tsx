import type { CSSProperties, ReactNode } from "react";
import Film from "./film";
import { Label, Photo, scene, type Clip, type Shot } from "./scene";
import s from "./journeys.module.css";
import pl from "./platform.module.css";

/*
 * 05 Japan, station-platform prototype (development preview, 8 December 2026, author's direction).
 * Night on an island platform. The author's film plays on the full-height portrait touchscreen of a digital
 * vending machine (the kind in JR stations), beside an ordinary drinks machine; across the far track, the four
 * photos are backlit adverts on the retaining wall. As the chapter scrolls a commuter train pulls out along the
 * far track (transform only), revealing the adverts. No text anywhere: no station name, prices or brands.
 *
 * Layers, back to front: sky, city, wall and track (SVG) → the photos (HTML) → the train (SVG, translated) →
 * the platform, bench, machines and canopy (SVG) → the film (HTML) → the title. Each SVG is drawn for a wide and a
 * tall (portrait) frame from one layout; the HTML sits on it in world units (platform.module.css).
 */

const film: Clip = { src: "/videos/lifestyle/japan.mp4", poster: "/videos/lifestyle/japan.jpg", width: 720, height: 1280, alt: "Vlog of 34 days in Japan" };
const stills: Shot[] = [
  { src: "/images/grid/photo2.webp", alt: "A lantern lighting up red foliage at dusk" },
  { src: "/images/grid/photo5.webp", alt: "Lights spilling from doorways onto a narrow street at night" },
  { src: "/images/grid/photo7.webp", alt: "Clouds over the rooftops of a hillside town" },
  { src: "/images/IMG_3726.webp", alt: "Snow lying in the fields below distant white-capped mountains" },
];

type Box = { x: number; y: number; w: number };
type Layout = {
  W: number; H: number;
  canopy: number; wallTop: number; track: number; edge: number; floorBase: number;
  ads: Box[];
  machine: { x: number; top: number; w: number }; screen: Box;
  vendor: { x: number; top: number; w: number };
  bench?: { x: number; n: number };
  column: number;
  train: { y: number; k: number };
  vp: number;
};

const wide: Layout = {
  W: 1600, H: 900, canopy: 66, wallTop: 292, track: 470, edge: 544, floorBase: 826,
  ads: [{ x: 64, y: 318, w: 226 }, { x: 318, y: 318, w: 226 }, { x: 572, y: 318, w: 226 }, { x: 826, y: 318, w: 226 }],
  machine: { x: 1094, top: 204, w: 300 }, screen: { x: 1119, y: 232, w: 250 },
  vendor: { x: 1404, top: 262, w: 236 },
  bench: { x: 640, n: 4 },
  column: 1690,
  train: { y: 296, k: 1 },
  vp: 800,
};

const tall: Layout = {
  W: 800, H: 1700, canopy: 66, wallTop: 330, track: 742, edge: 812, floorBase: 1560,
  ads: [{ x: 96, y: 362, w: 288 }, { x: 416, y: 362, w: 288 }, { x: 96, y: 554, w: 288 }, { x: 416, y: 554, w: 288 }],
  machine: { x: 250, top: 874, w: 300 }, screen: { x: 275, y: 902, w: 250 },
  vendor: { x: 560, top: 932, w: 236 },
  column: 30,
  train: { y: 330, k: 1.66 },
  vp: 400,
};

const h16 = (w: number) => w * 9 / 16;
const h9 = (w: number) => w * 16 / 9;
const far = 3000;

/* Sky, a low city, the retaining wall with its advert lightboxes, and the far track. */
function Back({ L, id }: { L: Layout; id: string }) {
  const { W, H, wallTop, track, edge, ads } = L;
  const buildings: ReactNode[] = [];
  for (let x = -600, n = 0; x < W + 600; n++) {
    const w = 60 + (n * 37) % 90, h = 50 + (n * 53) % 130;
    const top = wallTop - h;
    buildings.push(<rect key={`b${n}`} x={x} y={top} width={w} height={h + 4} fill={n % 3 ? "#121826" : "#161d2c"} />);
    /* Lit windows in runs along a few floors, not a grid of dots. */
    for (let r = 0; r < h / 16 - 1; r++) {
      if ((n * 5 + r * 3) % 4 > 1) continue;
      const from = ((n + r) * 13) % Math.max(1, w - 30), run = 14 + ((n * 11 + r * 7) % Math.max(1, w - from - 8));
      buildings.push(<rect key={`w${n}-${r}`} x={x + 4 + from} y={top + 8 + r * 16} width={Math.min(run, w - from - 8)} height="5" fill={(n + r) % 3 ? "#e3cf9c" : "#c4d6ea"} opacity={.35 + ((n * r) % 4) * .1} />);
    }
    x += w + 4;
  }
  return (
    <svg className={`${pl.layer} ${pl.back} ${pl[id]}`} viewBox={`0 0 ${W} ${H}`} overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070b14" /><stop offset=".7" stopColor="#141c2e" /><stop offset="1" stopColor="#262b3a" />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#30343a" /><stop offset="1" stopColor="#1f2226" />
        </linearGradient>
        <linearGradient id={`${id}-glow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f6ff" stopOpacity="0" /><stop offset="1" stopColor="#f3f6ff" stopOpacity=".09" />
        </linearGradient>
      </defs>
      <rect x={-far} y={-far} width={W + 2 * far} height={far + wallTop} fill={`url(#${id}-sky)`} />
      {buildings}
      {/* Retaining wall: concrete panels, a coping, and the lightboxes' steel cases. */}
      <rect x={-far} y={wallTop} width={W + 2 * far} height={track - wallTop} fill={`url(#${id}-wall)`} />
      <rect x={-far} y={wallTop} width={W + 2 * far} height="6" fill="#4a4f56" />
      {Array.from({ length: 40 }, (_, k) => <rect key={k} x={-1200 + k * 120} y={wallTop + 6} width="1.5" height={track - wallTop - 6} fill="#000" opacity=".25" />)}
      {ads.map((a, i) => {
        const ah = h16(a.w);
        return (
          <g key={i}>
            <rect x={a.x - 12} y={ah + a.y + 12} width={a.w + 24} height={track - (a.y + ah + 12)} fill={`url(#${id}-glow)`} />
            <rect x={a.x - 12} y={a.y - 12} width={a.w + 24} height={ah + 24} rx="2" fill="#8d939b" />
            <rect x={a.x - 12} y={a.y - 12} width={a.w + 24} height="2" fill="#d4d9df" />
            <rect x={a.x - 12} y={a.y + ah + 10} width={a.w + 24} height="2" fill="#4d5259" />
            <rect x={a.x - 3} y={a.y - 3} width={a.w + 6} height={ah + 6} fill="#f4f6fa" />
          </g>
        );
      })}
      {/* The far track: ballast, sleepers, two rails catching the platform light. */}
      <rect x={-far} y={track} width={W + 2 * far} height={edge - track + 40} fill="#1a1b1d" />
      {Array.from({ length: 120 }, (_, k) => <rect key={k} x={-1500 + k * 42} y={track + 18} width="26" height={edge - track - 30} fill="#2a2826" />)}
      {[track + 22, edge - 20].map((y) => <g key={y}><rect x={-far} y={y} width={W + 2 * far} height="7" fill="#3b3d40" /><rect x={-far} y={y} width={W + 2 * far} height="1.5" fill="#c9ced6" opacity=".7" /></g>)}
    </svg>
  );
}

/* A two-ended commuter train: stainless bodies, a green band, lit windows, doors and gangways. */
function Train({ L, id }: { L: Layout; id: string }) {
  const { k, y } = L.train;
  const cars = 3, carW = 1100, gap = 16, cab = 150;
  const bodyH = 236;
  const total = cab * 2 + cars * carW + (cars + 1) * gap;
  const start = -260;
  const carX = (i: number) => cab + gap + i * (carW + gap);
  const windows = (x: number, w: number) => <rect x={x} y={56} width={w} height={84} rx="5" fill={`url(#${id}-interior)`} />;
  return (
    <svg className={`${pl.layer} ${pl.train} ${pl[id]}`} viewBox={`0 0 ${L.W} ${L.H}`} overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-steelbody`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7b828b" /><stop offset=".06" stopColor="#c7ccd2" /><stop offset=".5" stopColor="#aeb4bb" /><stop offset="1" stopColor="#80868e" />
        </linearGradient>
        <linearGradient id={`${id}-interior`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbfbf4" /><stop offset=".72" stopColor="#e7ebe2" /><stop offset=".73" stopColor="#5d6a6a" /><stop offset="1" stopColor="#46514f" />
        </linearGradient>
        <linearGradient id={`${id}-nose`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5f666e" /><stop offset="1" stopColor="#b6bcc3" />
        </linearGradient>
      </defs>
      <g transform={`translate(${start} ${y}) scale(${k})`}>
        {/* Shadow on the wall behind the train. */}
        <rect x="20" y="14" width={total} height={bodyH} fill="#000" opacity=".35" />
        <rect x="0" y={bodyH} width={total} height="70" fill="#141619" />
        {/* Leading cab (left) and trailing cab (right, tail lights). */}
        {[0, total - cab].map((x, end) => (
          <g key={x}>
            <path d={end ? `M${x} 0 h${cab - 30} q30 0 30 40 v${bodyH - 40} h-${cab}z` : `M${x + cab} 0 h-${cab - 30} q-30 0 -30 40 v${bodyH - 40} h${cab}z`} fill={`url(#${id}-steelbody)`} />
            <path d={end ? `M${x + 10} 30 h${cab - 52} q18 0 22 24 v70 h-${cab - 30}z` : `M${x + cab - 10} 30 h-${cab - 52} q-18 0 -22 24 v70 h${cab - 30}z`} fill="#141a20" />
            <rect x={x} y={150} width={cab} height="20" fill="#2f8f4e" />
            <rect x={end ? x + cab - 34 : x + 10} y={186} width="24" height="10" rx="3" fill={end ? "#ff3b30" : "#fff6d8"} />
          </g>
        ))}
        {Array.from({ length: cars }, (_, i) => {
          const x = carX(i);
          const doors = [0.1, 0.34, 0.58, 0.82].map((f) => x + f * carW);
          return (
            <g key={i}>
              <rect x={x - gap} y="18" width={gap} height={bodyH - 36} fill="#1b1d20" />
              <rect x={x} y="0" width={carW} height={bodyH} fill={`url(#${id}-steelbody)`} />
              {/* Fine vertical ribs in the stainless steel. */}
              <rect x={x} y="150" width={carW} height="20" fill="#2f8f4e" />
              <rect x={x} y="150" width={carW} height="2" fill="#7fd19a" opacity=".6" />
              {/* Windows between the doors. */}
              {[x + 20, ...doors.map((d) => d + 86)].map((wx, j) => {
                const next = j < doors.length ? doors[j] : x + carW - 20;
                return wx < next - 30 ? <g key={j}>{windows(wx, next - wx - 10)}</g> : null;
              })}
              {/* Doors: two leaves, tall windows, rubber seals. */}
              {doors.map((d) => (
                <g key={d}>
                  <rect x={d} y="34" width="76" height={bodyH - 34} fill="#9aa1a9" />
                  <rect x={d + 37.5} y="34" width="1.5" height={bodyH - 34} fill="#2a2e33" />
                  <rect x={d + 8} y="52" width="24" height="100" rx="3" fill={`url(#${id}-interior)`} />
                  <rect x={d + 45} y="52" width="24" height="100" rx="3" fill={`url(#${id}-interior)`} />
                  <rect x={d} y="34" width="76" height={bodyH - 34} fill="none" stroke="#3a3f45" strokeWidth="2" />
                  <rect x={d} y="150" width="76" height="20" fill="#2f8f4e" opacity=".85" />
                </g>
              ))}
              <rect x={x} y="0" width={carW} height="3" fill="#e6eaef" opacity=".7" />
              <rect x={x} y={bodyH - 6} width={carW} height="6" fill="#3e4349" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/* The island platform: far edge, tactile strip, floor, bench, the two machines, a column and the canopy. */
function Front({ L, id }: { L: Layout; id: string }) {
  const { W, H, canopy, edge, floorBase, machine, screen, vendor, bench, column, vp } = L;
  const mh = floorBase - machine.top, vh = floorBase - vendor.top;
  const sh = h9(screen.w);
  /* Floor joints: horizontal lines spreading towards the viewer, and lines running to the vanishing point. */
  const joints: ReactNode[] = [];
  for (let k = 0, y = edge + 40; y < H + 900; k++, y += 18 + k * 14) joints.push(<rect key={`h${k}`} x={-far} y={y} width={W + 2 * far} height="1.2" fill="#000" opacity=".22" />);
  for (let k = -18; k <= 18; k++) joints.push(<line key={`v${k}`} x1={vp + k * 60} y1={edge + 32} x2={vp + k * 60 * 14} y2={edge + 32 + 13 * 400} stroke="#000" strokeOpacity=".18" strokeWidth="1.2" />);
  const rows = 3, slots = 5;
  const cans = ["#c8322c", "#2f6fb5", "#f0f0ea", "#2e8a4a", "#e0a226", "#6b3a1c", "#9ab7d6", "#d85d8a"];
  return (
    <svg className={`${pl.layer} ${pl.front} ${pl[id]}`} viewBox={`0 0 ${W} ${H}`} overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4d52" /><stop offset=".3" stopColor="#3d4045" /><stop offset="1" stopColor="#2a2c30" />
        </linearGradient>
        <radialGradient id={`${id}-spill`} cx=".5" cy="0" r="1">
          <stop offset="0" stopColor="#eaf2ff" stopOpacity=".16" /><stop offset=".45" stopColor="#eaf2ff" stopOpacity=".05" /><stop offset="1" stopColor="#eaf2ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cabinet`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f2f3f2" /><stop offset=".6" stopColor="#d9dbdb" /><stop offset="1" stopColor="#b9bcbd" />
        </linearGradient>
        <linearGradient id={`${id}-vendor`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a6fb0" /><stop offset=".7" stopColor="#225d95" /><stop offset="1" stopColor="#1b4a78" />
        </linearGradient>
        <linearGradient id={`${id}-window`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f9ff" /><stop offset="1" stopColor="#dde6f2" />
        </linearGradient>
        <linearGradient id={`${id}-tube`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#dfe9ff" />
        </linearGradient>
        <pattern id={`${id}-tactile`} width="10" height="16" patternUnits="userSpaceOnUse">
          <rect width="10" height="16" fill="#d9b51f" /><rect x="3" y="1" width="3" height="14" rx="1.5" fill="#f0cd3a" /><rect x="6" y="1" width="1" height="14" fill="#a8890e" opacity=".6" />
        </pattern>
      </defs>

      {/* Platform edge: a pale coping line, the yellow tactile strip, then the floor running towards us. */}
      <rect x={-far} y={edge} width={W + 2 * far} height={far} fill={`url(#${id}-floor)`} />
      <rect x={-far} y={edge} width={W + 2 * far} height="5" fill="#d8dadd" />
      <rect x={-far} y={edge + 5} width={W + 2 * far} height="3" fill="#000" opacity=".4" />
      <rect x={-far} y={edge + 14} width={W + 2 * far} height="16" fill={`url(#${id}-tactile)`} />
      {joints}

      {/* Light from the machines pooling on the floor in front of them. */}
      <ellipse cx={machine.x + machine.w / 2 + 60} cy={floorBase} rx={machine.w * 1.15} ry={(H - floorBase) * .9 + 60} fill={`url(#${id}-spill)`} />

      {/* A row of moulded seats on a steel beam. */}
      {bench && Array.from({ length: bench.n }, (_, i) => {
        const bx = bench.x + i * 74, by = floorBase - 112;
        return (
          <g key={i}>
            <path d={`M${bx} ${by} q0 -60 8 -64 h50 q8 4 8 64z`} fill="#c25a2a" />
            <path d={`M${bx + 4} ${by - 6} q0 -50 6 -54`} stroke="#ffb489" strokeOpacity=".5" strokeWidth="2" fill="none" />
            <rect x={bx - 2} y={by - 2} width="70" height="16" rx="6" fill="#a84a20" />
            <rect x={bx} y={by - 2} width="66" height="2" fill="#ffb489" opacity=".5" />
          </g>
        );
      })}
      {bench && <>
        <rect x={bench.x - 10} y={floorBase - 98} width={bench.n * 74 + 8} height="10" fill="#5f646b" />
        {[bench.x + 10, bench.x + bench.n * 74 - 30].map((x) => <rect key={x} x={x} y={floorBase - 90} width="12" height="90" fill="#4c5157" />)}
        <ellipse cx={bench.x + bench.n * 37} cy={floorBase + 2} rx={bench.n * 40} ry="7" fill="#000" opacity=".35" />
      </>}

      {/* Contact shadows under the machines. */}
      <rect x={machine.x - 16} y={floorBase - 6} width={machine.w + vendor.w + 40} height="14" rx="7" fill="#000" opacity=".55" />

      {/* The digital machine: white cabinet, black glass front round the portrait screen, payment panel and flap. */}
      <path d={`M${machine.x} ${machine.top} l-22 10 v${mh - 10} l22 0z`} fill="#9ea2a5" />
      <rect x={machine.x} y={machine.top} width={machine.w} height={mh} rx="6" fill={`url(#${id}-cabinet)`} />
      <rect x={machine.x} y={machine.top} width={machine.w} height="2" fill="#fff" />
      <rect x={machine.x + 12} y={machine.top + 14} width={machine.w - 24} height={screen.y + sh - machine.top + 4} rx="4" fill="#07090b" />
      <rect x={machine.x + 13} y={machine.top + 15} width={machine.w - 26} height="1.5" fill="#5b6570" />
      {/* Payment panel: a contactless pad (plain waves), coin and note slots, a return lever. */}
      {(() => {
        const py = screen.y + sh + 22;
        return (
          <g>
            <rect x={machine.x + 20} y={py} width={machine.w - 40} height="58" rx="4" fill="#cfd2d3" stroke="#9fa3a6" />
            <rect x={machine.x + 32} y={py + 10} width="54" height="38" rx="5" fill="#222" />
            {[8, 14, 20].map((r) => <path key={r} d={`M${machine.x + 52} ${py + 29 - r / 2} a${r} ${r} 0 0 1 0 ${r}`} stroke="#5fd0ff" strokeWidth="2" fill="none" transform={`translate(${r / 2} 0)`} />)}
            <rect x={machine.x + 112} y={py + 14} width="10" height="26" rx="2" fill="#333" />
            <rect x={machine.x + 146} y={py + 22} width="64" height="8" rx="2" fill="#333" />
            <rect x={machine.x + 232} y={py + 14} width="26" height="26" rx="13" fill="#b5b9bb" stroke="#888" />
          </g>
        );
      })()}
      <rect x={machine.x + 40} y={floorBase - 70} width={machine.w - 80} height="48" rx="4" fill="#1a1c1e" />
      <rect x={machine.x + 40} y={floorBase - 70} width={machine.w - 80} height="3" fill="#000" opacity=".6" />
      <rect x={machine.x} y={floorBase - 12} width={machine.w} height="12" fill="#55595c" />

      {/* An ordinary drinks machine beside it: dummy cans behind glass, blank selection buttons, coin slot, bay. */}
      <rect x={vendor.x} y={vendor.top} width={vendor.w} height={vh} rx="5" fill={`url(#${id}-vendor)`} />
      <rect x={vendor.x} y={vendor.top} width={vendor.w} height="2" fill="#8fc0ec" />
      <rect x={vendor.x + 14} y={vendor.top + 16} width={vendor.w - 28} height={rows * 78 + 10} rx="3" fill={`url(#${id}-window)`} />
      {Array.from({ length: rows * slots }, (_, n) => {
        const r = Math.floor(n / slots), c = n % slots;
        const cw = (vendor.w - 48) / slots;
        const cx = vendor.x + 24 + c * cw, cy = vendor.top + 26 + r * 78;
        return (
          <g key={n}>
            <rect x={cx + 6} y={cy + (n % 2 ? 6 : 0)} width={cw - 14} height={n % 2 ? 46 : 52} rx="4" fill={cans[(n * 3 + r) % cans.length]} />
            <rect x={cx + 8} y={cy + (n % 2 ? 8 : 2)} width="3" height="40" fill="#fff" opacity=".35" />
            <rect x={cx + 6} y={cy + 58} width={cw - 14} height="8" rx="2" fill="#2b2f33" />
            <rect x={cx + 6 + (cw - 14) / 2 - 4} y={cy + 59} width="8" height="6" rx="2" fill="#62e07a" opacity=".85" />
          </g>
        );
      })}
      <rect x={vendor.x + 18} y={vendor.top + rows * 78 + 48} width="80" height="56" rx="4" fill="#173f66" />
      <rect x={vendor.x + 40} y={vendor.top + rows * 78 + 60} width="10" height="28" rx="2" fill="#0d0f11" />
      <rect x={vendor.x + 20} y={floorBase - 78} width={vendor.w - 40} height="50" rx="4" fill="#0f1a26" />
      <rect x={vendor.x} y={floorBase - 12} width={vendor.w} height="12" fill="#163a5c" />

      {/* A canopy column and the canopy's underside with its strip lights. */}
      <rect x={column - 18} y={-far} width="36" height={far + floorBase + 40} fill="#53595f" />
      <rect x={column - 18} y={-far} width="6" height={far + floorBase + 40} fill="#8a9097" />
      <rect x={column + 10} y={-far} width="8" height={far + floorBase + 40} fill="#33373c" />
      <rect x={-far} y={-far} width={W + 2 * far} height={far + canopy} fill="#16191d" />
      <rect x={-far} y={canopy - 14} width={W + 2 * far} height="14" fill="#2a2e34" />
      <rect x={-far} y={canopy - 14} width={W + 2 * far} height="1.5" fill="#6c737b" />
      {Array.from({ length: 30 }, (_, k) => {
        const x = -1400 + k * 230;
        return <g key={k}><rect x={x} y={canopy - 30} width="150" height="12" rx="2" fill="#3a3f46" /><rect x={x + 6} y={canopy - 22} width="138" height="6" rx="3" fill={`url(#${id}-tube)`} /></g>;
      })}
    </svg>
  );
}

const place = (a: Box, b: Box) => ({ "--x": a.x, "--y": a.y, "--w": a.w, "--xm": b.x, "--ym": b.y, "--wm": b.w } as CSSProperties);

export default function PlatformScene() {
  return (
    <section {...scene(4, pl.platform)}>
      <div className={`${s.stage} ${pl.stage}`}>
        <div className={pl.view}>
          <Back L={wide} id="wide" />
          <Back L={tall} id="tall" />
          <div role="group" aria-label="Photos from Japan">
            {stills.map((shot, i) => (
              <div key={shot.src} className={`${pl.at} ${pl.ad}`} style={place(wide.ads[i], tall.ads[i])}>
                <Photo {...shot} aspect="16 / 9" sizes="(max-width: 700px) 40vw, 16vw" />
              </div>
            ))}
          </div>
          <Train L={wide} id="wide" />
          <Train L={tall} id="tall" />
          <Front L={wide} id="wide" />
          <Front L={tall} id="tall" />
          <div className={`${pl.at} ${pl.screen}`} style={place(wide.screen, tall.screen)}>
            <Film {...film} label={film.alt} ambient sizes="(max-width: 700px) 35vw, 18vw" />
          </div>
          <div className={`${pl.at} ${pl.title}`} style={place({ x: 64, y: 96, w: 900 }, { x: 60, y: 96, w: 680 })}>
            <Label index={4} kicker="Japan · on the platform" title="2 months in Japan" className={pl.label} />
          </div>
        </div>
      </div>
    </section>
  );
}
