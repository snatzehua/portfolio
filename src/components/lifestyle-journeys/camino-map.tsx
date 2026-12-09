import type { CSSProperties } from "react";
import m from "./camino-map.module.css";

/*
 * The route the author walked from Ferrol to Santiago de Compostela, printed on a folded paper sheet lying in the
 * Best Idea scene. Coastline, rías and route are traced from the author's own map screenshot (Google Maps, satellite
 * view, 458 × 728 px; 4 December 2026): every coordinate below is in that screenshot's pixels, so the drawing can be
 * re-checked against it. The coast is simplified. The marked stops are the author's overnight stops (author, 4 December
 * 2026): Ferrol, Cabanas, Betanzos, Bruma, Sigüeiro, Santiago. Cabanas, Betanzos and Bruma sit on the author's pins;
 * Sigüeiro had no pin and is placed on the line at its real position before Santiago. The author's other pins only
 * shape the line. The printed base (towns, roads, graticule) is described below. No dates. Ferrol to Cabanas goes round the Ría de Ferrol
 * (author, 4 December 2026), not over the bridge. The scene drives two variables: --unfold opens the folded packet
 * panel by panel, then --route draws the line in and each stop appears as the line reaches it. Both default to 1: the
 * base style is the open, finished map, so reduced motion shows it complete.
 */

type Point = readonly [number, number];

// Land/sea boundary, from the top edge (north of Ferrol) round the rías of Ferrol, Ares, Betanzos and O Burgo to the
// left edge west of A Coruña.
const coast: Point[] = [
  [302, 0], [296, 12], [284, 26], [268, 36], [250, 42], [234, 50], [224, 60], [224, 74], [216, 88], [214, 102], [220, 112],
  [212, 126], [208, 140],
  // Ría de Ferrol: north shore in, past Ferrol to the head of the ría (Neda), then the south shore out.
  [222, 142], [240, 140], [258, 138], [272, 136], [279, 131], [290, 136], [304, 136], [312, 129], [318, 122], [326, 113],
  [332, 106], [337, 110], [336, 122], [331, 134], [324, 144], [310, 148], [294, 150], [276, 151], [258, 154], [242, 158], [236, 165],
  // Ría de Ares, then Ría de Betanzos.
  [246, 174], [260, 180], [272, 184], [280, 179], [292, 180], [306, 182], [314, 185], [318, 190], [310, 195], [300, 195],
  [292, 200], [297, 210], [298, 224], [302, 238], [304, 251], [300, 260], [292, 258], [286, 245], [284, 229], [280, 215],
  [268, 207], [256, 204], [242, 202], [230, 196], [216, 194], [208, 200], [204, 214], [202, 230], [200, 246], [202, 256],
  // Ría de O Burgo, the A Coruña peninsula and the coast west to Arteixo.
  [196, 262], [190, 252], [186, 236], [190, 221], [184, 210], [172, 206], [160, 210], [140, 224], [120, 232], [100, 232],
  [84, 240], [80, 260], [68, 276], [40, 277], [16, 276], [0, 280],
];

/** A named overnight stop; `label` is where its name sits (x, y, anchor). */
type Stop = { at: Point; name: string; label: [number, number, "start" | "end"] };
type RouteNode = Point | Stop;

// The walk, in order. Bare points (including the author's other pins) only shape the line between stops.
const walk: RouteNode[] = [
  { at: [298, 132], name: "Ferrol", label: [286, 120, "end"] },
  // Round the Ría de Ferrol on foot rather than over the bridge (author, 4 December 2026): east along the north shore,
  // round the head of the ría, back along the south shore, then south to Cabanas.
  [306, 124], [314, 116], [322, 106], [331, 99], [340, 104], [343, 116], [342, 130], [336, 143], [327, 152], [318, 158],
  [317, 170], [322, 184],
  { at: [327, 199], name: "Cabanas", label: [313, 205, "end"] },
  [322, 214], [315, 231],
  [306, 248],
  [304, 270], [302, 290],
  { at: [301, 309], name: "Betanzos", label: [315, 316, "start"] },
  [286, 316], [264, 322], [240, 330],
  [216, 338],
  [212, 357], [207, 380], [204, 402],
  { at: [204, 422], name: "Bruma", label: [219, 426, "start"] },
  [192, 438],
  [182, 452],
  [186, 470],
  [193, 486],
  [195, 502], [186, 530], [172, 558],
  { at: [158, 582], name: "Sigüeiro", label: [173, 586, "start"] },
  [145, 607], [128, 632], [108, 648],
  { at: [92, 656], name: "Santiago de Compostela", label: [108, 652, "start"] },
];

const isStop = (node: RouteNode): node is Stop => !Array.isArray(node);
const route = walk.map((node) => (isStop(node) ? node.at : node));

// Smooth a polyline through its points (Catmull-Rom as cubic Béziers).
function smooth(points: Point[]) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

const coastLine = smooth(coast);
const sea = `${coastLine} L-20 284 L-20 -20 L302 -20 Z`;
const routeLine = smooth(route);

// Where each stop sits along the route (0–1), so it appears as the line arrives.
const lengths = route.map((point, i) => (i === 0 ? 0 : Math.hypot(point[0] - route[i - 1][0], point[1] - route[i - 1][1])));
const total = lengths.reduce((sum, length) => sum + length, 0);
let walked = 0;
const stops = walk.flatMap((node, i) => {
  walked += lengths[i];
  return isStop(node) ? [{ ...node, along: walked / total }] : [];
});
const [ferrol] = stops;
const santiago = stops[stops.length - 1];

const reach = (along: number) => ({ "--at": along.toFixed(3) }) as CSSProperties;


/*
 * The printed base of the map, as one image that each of the six paper panels shows its own slice of, folded or
 * open. Printed like a real road atlas page (author request, 7 December 2026):
 * land with a faint mottled tint (texture only), the sea deepening offshore with water-lining rings, a 10′ graticule
 * labelled in degrees, real towns, the main roads, a scale bar, a title cartouche and a compass rose.
 * Placement: the screenshot is Web Mercator, so a similarity fit of the five pinned stops to their real coordinates
 * (residuals under 9 px) gives x = 36004·λ + 5463, y = 30538 − 36004·ln tan(π/4 + φ/2), λ and φ in radians. Towns and
 * graticule are placed with it from approximate public coordinates; the roads are schematic lines through the real
 * towns they serve (AP-9, and the N-550 from A Coruña through Carral, Ordes and Sigüeiro), not traced alignments.
 * 10 km is 77.4 px at this latitude. Towns the route or a stop label would cover (Narón, Neda, Fene, Pontedeume,
 * Miño, Bergondo, Paderne, Carral) are left unlabelled.
 */
const lat = [[553, "43°00′"], [409.6, "43°10′"], [265.8, "43°20′"], [121.6, "43°30′"]] as const;
const lon = [[121.7, "8°30′"], [226.4, "8°20′"], [331.2, "8°10′"]] as const;
// [x, y, name, label dx, label dy, anchor]
const towns: [number, number, string, number, number, "start" | "middle" | "end"][] = [
  [236.7, 266.1, "Oleiros", 5, 3.5, "start"], [274.4, 246.2, "Sada", -5, 3.5, "end"], [275, 160, "Mugardos", -5, 3.5, "end"],
  [283.8, 186, "Ares", -5, 3.5, "end"], [192.1, 304.9, "Culleredo", -5, 3.5, "end"], [220.4, 299.7, "Cambre", 5, 3.5, "start"],
  [116.7, 291.1, "Arteixo", 0, -5, "middle"], [255.6, 372.2, "Abegondo", 5, 3.5, "start"], [179.5, 486.8, "Ordes", -5, 3.5, "end"],
  [175.1, 642.2, "Lavacolla", 5, 3.5, "start"],
];
const pts = (list: number[][]) => list.map(([x, y]) => `${x} ${y}`).join(" ");
const ap9 = [
  // Ferrol branch: round the head of the Ría de Ferrol, over the Ría de Ares at Pontedeume, past Miño to Guísamo.
  pts([[300, 140], [322, 124], [338, 116], [344, 134], [340, 156], [332, 182], [326, 204], [316, 228], [310, 256], [302, 282], [280, 300]]),
  // Main line: A Coruña – Guísamo, then south to Santiago east of the N-550.
  pts([[190, 262], [214, 284], [246, 296], [280, 300]]),
  pts([[280, 300], [262, 330], [242, 380], [224, 432], [210, 484], [198, 536], [178, 590], [150, 630], [110, 662]]),
];
const n550 = pts([[184, 262], [194, 300], [212, 356], [198, 420], [180, 487], [168, 540], [158, 582], [130, 625], [96, 660]]);
const road = (d: string, color: string, w: number) =>
  `<polyline points="${d}" fill="none" stroke="#fffaf0" stroke-width="${w + 2.4}" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>` +
  `<polyline points="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const shield = (x: number, y: number, text: string, fill: string, w = 26) =>
  `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-6.5" width="${w}" height="13" rx="2" fill="${fill}" stroke="#fffaf0" stroke-width="1.2"/>` +
  `<text y="3.6" text-anchor="middle" fill="#fff" font-family="system-ui, sans-serif" font-weight="700" font-size="9.5">${text}</text></g>`;
const sans = `font-family="system-ui, sans-serif"`;
const baseSvg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 458 710" preserveAspectRatio="none">` +
  `<defs><clipPath id="s"><path d="${sea}"/></clipPath>` +
  `<linearGradient id="d" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="260"><stop offset="0" stop-color="#7fa4ad"/><stop offset="1" stop-color="#a9c6c8"/></linearGradient>` +
  `<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="7"/>` +
  `<feColorMatrix values="0 0 0 0 .42  0 0 0 0 .46  0 0 0 0 .3  0 0 0 .55 -.2"/></filter></defs>` +
  // Land: a pale green-cream tint and soft mottling.
  `<rect width="458" height="710" fill="#e9ead0" opacity=".45"/>` +
  `<rect width="458" height="710" filter="url(#n)" opacity=".6"/>` +
  // Sea, deepening offshore, with water-lining rings and the pale shallows.
  `<path d="${sea}" fill="url(#d)"/>` +
  `<g clip-path="url(#s)" fill="none" stroke-linejoin="round">` +
  `<path d="${coastLine}" stroke="#4f7480" stroke-opacity=".22" stroke-width="30"/><path d="${coastLine}" stroke="url(#d)" stroke-width="28.4"/>` +
  `<path d="${coastLine}" stroke="#4f7480" stroke-opacity=".3" stroke-width="17"/><path d="${coastLine}" stroke="url(#d)" stroke-width="15.4"/>` +
  `<path d="${coastLine}" stroke="#e3eeeb" stroke-opacity=".7" stroke-width="7"/></g>` +
  `<path d="${coastLine}" fill="none" stroke="#3f6672" stroke-width="1.3" stroke-linejoin="round" stroke-opacity=".9"/>` +
  // Graticule every 10′.
  `<g stroke="#2f4f5a" stroke-opacity=".28" stroke-width=".6">` +
  lat.map(([y]) => `<line x1="0" x2="458" y1="${y}" y2="${y}"/>`).join("") +
  lon.map(([x]) => `<line x1="${x}" x2="${x}" y1="0" y2="710"/>`).join("") + `</g>` +
  // Roads: the N-550 under the AP-9, then their shields.
  road(n550, "#e3a13a", 2.2) + ap9.map((d) => road(d, "#c0432e", 2.8)).join("") +
  shield(372, 168, "AP-9", "#2d5fa8") + shield(232, 424, "AP-9", "#2d5fa8") + shield(172, 400, "N-550", "#c0432e", 32) +
  // Towns: dot, then name.
  towns.map(([x, y, name, dx, dy, a]) =>
    `<circle cx="${x}" cy="${y}" r="2.6" fill="#3b2618" stroke="#fffaf0" stroke-width="1"/>` +
    `<text x="${x + dx}" y="${y + dy}" text-anchor="${a}" ${sans} font-size="10" fill="#3b2618" opacity=".8" paint-order="stroke" stroke="#f3ead6" stroke-width="2.6" stroke-linejoin="round">${name}</text>`).join("") +
  // A Coruña, the city, as a block of built-up area with a heavier label.
  `<circle cx="180" cy="244" r="7" fill="#c9a98a" stroke="#3b2618" stroke-width="1"/>` +
  `<text x="166" y="246" text-anchor="end" ${sans} font-weight="700" font-size="13.5" letter-spacing=".4" fill="#3b2618" paint-order="stroke" stroke="#f3ead6" stroke-width="3" stroke-linejoin="round">A CORUÑA</text>` +
  `<text x="92" y="96" text-anchor="middle" fill="#2f5560" opacity=".6" font-family="Georgia, serif" font-style="italic" font-size="13" letter-spacing="3">OCÉANO</text>` +
  `<text x="92" y="114" text-anchor="middle" fill="#2f5560" opacity=".6" font-family="Georgia, serif" font-style="italic" font-size="13" letter-spacing="3">ATLÁNTICO</text>` +
  // Neat line, with the graticule's degree labels in the margin band.
  `<rect x="1" y="1" width="456" height="708" fill="none" stroke="#3b2618" stroke-opacity=".55" stroke-width="1.6"/>` +
  `<rect x="5" y="5" width="448" height="700" fill="none" stroke="#3b2618" stroke-opacity=".3" stroke-width=".6"/>` +
  `<g ${sans} font-size="8" fill="#3b2618" opacity=".7">` +
  lat.map(([y, t]) => `<text x="9" y="${y - 2.5}">${t}N</text>`).join("") +
  lon.map(([x, t]) => `<text x="${x + 2.5}" y="700">${t}W</text>`).join("") + `</g>` +
  // Title cartouche and legend.
  `<g transform="translate(352 14)"><rect width="94" height="64" fill="#f6efdc" stroke="#3b2618" stroke-opacity=".5" stroke-width=".8"/>` +
  `<text x="47" y="15" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="11.5" fill="#3b2618">Camino Inglés</text>` +
  `<text x="47" y="26" text-anchor="middle" ${sans} font-size="7" letter-spacing=".6" fill="#3b2618" opacity=".7">FERROL – SANTIAGO</text>` +
  `<line x1="8" x2="26" y1="38" y2="38" stroke="#d99a12" stroke-width="2.6" stroke-dasharray="5 3"/><text x="31" y="40.5" ${sans} font-size="7" fill="#3b2618">Route walked</text>` +
  `<line x1="8" x2="26" y1="48" y2="48" stroke="#c0432e" stroke-width="2.6"/><text x="31" y="50.5" ${sans} font-size="7" fill="#3b2618">Autopista</text>` +
  `<line x1="8" x2="26" y1="58" y2="58" stroke="#e3a13a" stroke-width="2"/><text x="31" y="60.5" ${sans} font-size="7" fill="#3b2618">Carretera nacional</text></g>` +
  // Scale bar: 10 km is 77.4 px.
  `<g transform="translate(250 672)" ${sans} font-size="8" fill="#3b2618">` +
  `<rect width="38.7" height="4" fill="#3b2618"/><rect x="38.7" width="38.7" height="4" fill="#fffaf0" stroke="#3b2618" stroke-width=".8"/>` +
  `<text y="-3" text-anchor="middle">0</text><text x="38.7" y="-3" text-anchor="middle">5</text><text x="77.4" y="-3" text-anchor="middle">10 km</text></g>` +
  // Compass rose.
  `<g transform="translate(404 618)" fill="#3b2618" opacity=".6">` +
  `<circle r="17" fill="none" stroke="#3b2618" stroke-width=".8"/>` +
  `<path d="M0 -24 L4 -4 L0 0 L-4 -4 Z"/><path d="M0 24 L4 4 L0 0 L-4 4 Z" opacity=".45"/>` +
  `<path d="M24 0 L4 4 L0 0 L4 -4 Z" opacity=".45"/><path d="M-24 0 L-4 4 L0 0 L-4 -4 Z" opacity=".45"/>` +
  `<text y="-29" text-anchor="middle" ${sans} font-weight="600" font-size="11" letter-spacing="1">N</text></g>` +
  `</svg>`;
const baseImage = `data:image/svg+xml,${encodeURIComponent(baseSvg)}`;
const basePrint = `url("${baseImage}")`;

/*
 * The sheet folded in six: two columns, three rows. Folded, the bottom and then the top row lie over the middle row
 * and the right column lies over the left, so the packet is the size of one panel (the left middle one). It opens
 * along its creases in reverse: the right column swings out, the top row lifts, then the bottom row drops.
 * The six panels are the sheet itself, folded and open alike: each face is a window onto one full-size copy of the
 * sheet (printed side on the front, plain outside on the back), so print, paper grain and crease shading stay in
 * register through the whole movement and nothing is swapped when it lands. --cx/--cy pick the window's column and
 * row; a back face is turned over (rotateY), so its column is the mirrored one.
 */
const rows = ["top", "mid", "bot"] as const;
const windowAt = (cx: number, cy: number) => ({ "--cx": cx, "--cy": cy }) as CSSProperties;
function Column({ side }: { side: "left" | "right" }) {
  const c = side === "left" ? 0 : 1;
  return (
    <div className={`${m.col} ${side === "left" ? m.colL : m.colR}`}>
      {rows.map((row, r) => (
        <div key={row} className={`${m.panel} ${m[row]}`}>
          <span className={m.face}>
            <span className={m.page} style={windowAt(c, r)} />
          </span>
          <span className={`${m.face} ${m.back}`}>
            <span className={m.page} style={windowAt(1 - c, r)} />
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CaminoMap() {
  return (
    <div className={m.map}>
      <div className={m.sheet} role="img" aria-label="Route walked from Ferrol to Santiago de Compostela">
        <div className={m.fold} style={{ "--print": basePrint } as CSSProperties} aria-hidden="true"><Column side="left" /><Column side="right" /></div>
        {/* The route and stops, drawn onto the open sheet after it has unfolded (--route starts once --unfold is 1). */}
        <svg className={m.print} viewBox="0 0 458 710" aria-hidden="true">
          <defs>
            <mask id="camino-map-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="458" height="710">
              <path className={m.reveal} d={routeLine} pathLength={1} />
            </mask>
          </defs>

          <path className={m.casing} d={routeLine} mask="url(#camino-map-reveal)" />
          <path className={m.route} d={routeLine} mask="url(#camino-map-reveal)" />

          {stops.map((stop) => {
            const end = stop === ferrol || stop === santiago;
            return (
              <g key={`${stop.at[0]}-${stop.at[1]}`} className={`${m.stop} ${end ? m.end : ""}`} style={reach(stop.along)}>
                {end && <circle className={m.ring} cx={stop.at[0]} cy={stop.at[1]} r="11" />}
                <circle cx={stop.at[0]} cy={stop.at[1]} r={end ? 6.5 : 5} />
              </g>
            );
          })}

          {stops.filter((stop) => stop !== santiago).map((stop) => (
            <text key={stop.name} className={`${m.place} ${m.stop}`} style={reach(stop.along)} x={stop.label[0]} y={stop.label[1]} textAnchor={stop.label[2]}>{stop.name}</text>
          ))}
          <text className={`${m.place} ${m.stop}`} style={reach(santiago.along)} x={santiago.label[0]} y={santiago.label[1]}>
            <tspan>Santiago de</tspan><tspan x={santiago.label[0]} dy="1.15em">Compostela</tspan>
          </text>

        </svg>
      </div>
    </div>
  );
}
