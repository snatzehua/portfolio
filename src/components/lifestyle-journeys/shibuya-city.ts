/*
 * Shibuya Crossing at dusk, for the Japan chapter (japan-scene.tsx). The composition follows the author's
 * street-level reference (8 December 2026), seen from a raised point across the scramble: on the left a broad
 * glazed corner building (QFRONT's place) with its big landscape screen across the upper glass (the four photos
 * as a 2 × 2 wall), lit storeys and a bright shop entrance below it; immediately to its right the mouth of the side street, running between pavements, lit
 * blade signs, lamps and waiting traffic to a far vanishing point under the OIOI tower; on the right the
 * rounded corner opposite, a true cylinder in the projection, crowned by its 109 sign, with a tall portrait
 * screen on its front carrying the film (positions corrected against the author's photo of the crossing,
 * 8 December 2026: the 109 sign is on the rounded tower, its screen is portrait and QFRONT's is landscape). Crossings after the overhead reference (one across the street mouth, one
 * on each side, one near, and the diagonal X), anchored to the corners; crowds gather unevenly at the kerbs
 * and cross in clumps. Light after the author's vlog frame: an overcast slate sky, dark blocks, bright shops
 * and signs in places rather than rows of lit windows. An original illustration, not a trace.
 *
 * The city is drawn once, on the server, as a static SVG served by src/app/lifestyle/shibuya/[file]; the page
 * carries no drawing nodes. Two lights (dusk, night) are crossfaded by opacity as the chapter scrolls. The film
 * and the photo screens are HTML laid over the drawing in the same world units (japan.module.css mirrors
 * FRAMES, BILLBOARD and SCREENS); both face the viewer, so they need no transform.
 *
 * World units: x across, y down, z depth from the plane of the film (z < 0 is nearer). The ground is y = 760,
 * the eye level (horizon) y = 620, and the street's vanishing point is (830, 620).
 */

export type Light = "dusk" | "night";
export type Frame = "wide" | "tall";

/** The world window each frame shows: the SVG's viewBox, scaled with xMidYMid meet (mirrored in japan.module.css). */
export const FRAMES: Record<Frame, [x: number, y: number, w: number, h: number]> = {
  // Sky above the left-hand building's roof (y 217) keeps the chapter title clear of it at common desktop sizes.
  wide: [0, -40, 1600, 1040],
  // Portrait stages: from the left edge of QFRONT's screen to the far side of the film on the rounded corner.
  tall: [330, -440, 1010, 1720],
};

/** The film opening (exactly 9:16) on the rounded corner's front, square to the viewer; its LED cabinet is drawn around it. */
export const BILLBOARD = { x: 1078, y: 150, w: 207, h: 368 };

/** QFRONT's landscape screen: a 2 × 2 wall of 16:9 photos. Outer box (x, y, w), gap and padding; its height follows. */
export const SCREENS = { x: 352, y: 252, w: 326, gap: 4, pad: 4 };
const screensHeight = () => { const cell = (SCREENS.w - 2 * SCREENS.pad - SCREENS.gap) / 2; return 2 * (cell * 9) / 16 + SCREENS.gap + 2 * SCREENS.pad; };

const HORIZON = 480, GROUND = 760, CENTRE = 830, FOCAL = 1600;
type Pt = [number, number];
type XZ = [x: number, z: number];

const depth = (z: number) => FOCAL / (FOCAL + z);
const project = (x: number, y: number, z: number): Pt => {
  const k = depth(z);
  return [CENTRE + (x - CENTRE) * k, HORIZON + (y - HORIZON) * k];
};
const onGround = (x: number, z: number) => project(x, GROUND, z);
/** Ground outlines; anything nearer than z = -1350 lies below every frame. */
const ground = (points: XZ[]) => points.map(([x, z]) => onGround(x, Math.max(z, -1350)));
const n = (v: number) => String(Math.round(v * 10) / 10);
const rand = (a: number, b = 0, c = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Smooth 1D value noise in [0, 1): neighbouring windows share their state, so lit windows come in runs. */
const noise = (x: number, seed: number) => {
  const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f);
  return rand(i, seed, 5) * (1 - t) + rand(i + 1, seed, 5) * t;
};
const pick = <T,>(list: T[], r: number) => list[Math.floor(r * list.length) % list.length];
const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

function mix(a: string, b: string, t: number) {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [p, q] = [rgb(a), rgb(b)];
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

/** Collects shapes by colour and writes one <path> per colour; flush() between layers that overlap. */
class Paint {
  private out: string[] = [];
  private groups = new Map<string, string[]>();
  add(fill: string, points: Pt[]) {
    const d = `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
    const list = this.groups.get(fill);
    if (list) list.push(d); else this.groups.set(fill, [d]);
  }
  raw(markup: string) { this.flush(); this.out.push(markup); }
  flush() {
    for (const [fill, ds] of this.groups) this.out.push(`<path fill="${fill}" d="${ds.join("")}"/>`);
    this.groups.clear();
  }
  toString() { this.flush(); return this.out.join(""); }
}

const palettes = {
  dusk: {
    sky: ["#1b2a52", "#2a3d6e", "#40568a", "#6a7aa3"], haze: .3, cloud: "#4a5c8a", cloudOpacity: .25,
    far: "#2a3137", near: "#242a30", farLit: .04, farWindow: "#77705f",
    shade: .04,
    glassOff: ["#2a3652", "#30405c", "#384866", "#25304a"], glassOn: ["#d6b985", "#e4cfa6", "#b7c3cb", "#c59f6c", "#ddd5c2"],
    occupied: .4, lit: .4,
    slab: "#38414b", parapet: "#5a636c", mullion: "#191e24",
    cafe: ["#e3c18a", "#edd5a8", "#d8b078", "#f0dfc0"], cafeCeiling: "#fff1d4", silhouette: "#4a3a2c",
    shopLit: ["#d9bf90", "#e6d2ab", "#c9d3d6", "#dbb07b"], shopBright: "#f6e6c4", shopDim: "#57564f", shutter: "#2b2e32",
    signDim: .18,
    asphalt: ["#2b3035", "#1d2125"], pavement: "#383b3e", kerb: "#56595a", stripe: "#9a9c99", lane: "#787a78", centre: "#a2946a",
    legs: "#171a1f", head: "#1a1d22",
    coats: ["#22262d", "#2e323a", "#3a3e46", "#493f43", "#323e3e", "#5a534a", "#6c655b", "#41352f", "#7b7367", "#2a2f38"],
    foliage: ["#1d241f", "#232b25", "#181e1a"],
    screenGlow: .17, spill: .11, lampGlow: .3, headGlow: .4, tailGlow: .35, fairy: .25,
  },
  night: {
    sky: ["#070d24", "#0d1a3d", "#162a5a", "#22386b"], haze: .42, cloud: "#1b2a55", cloudOpacity: .2,
    far: "#1b2026", near: "#171b21", farLit: .12, farWindow: "#c7b289",
    shade: .32,
    glassOff: ["#16213a", "#1b2842", "#22304d", "#121b30"], glassOn: ["#e9cf9c", "#f3e5c6", "#cad6de", "#dcb47c", "#efe6d2"],
    occupied: .85, lit: .68,
    slab: "#2a3038", parapet: "#47505a", mullion: "#0c0f13",
    cafe: ["#f2cf92", "#f8e2b6", "#e9bb7c", "#fbeccc"], cafeCeiling: "#fff8e8", silhouette: "#3a2b20",
    shopLit: ["#efd3a0", "#f6e4bf", "#dbe5e8", "#eebf84"], shopBright: "#fff3d9", shopDim: "#3f3e3a", shutter: "#1c1e22",
    signDim: 0,
    asphalt: ["#1c2025", "#121418"], pavement: "#2a2c30", kerb: "#44474a", stripe: "#8c8d8a", lane: "#666865", centre: "#8f8159",
    legs: "#111419", head: "#13161b",
    coats: ["#181b21", "#22262d", "#2c3038", "#372f33", "#252f2f", "#45403a", "#544e46", "#302722", "#5e584f", "#1e222a"],
    foliage: ["#121714", "#171d19", "#0e1210"],
    screenGlow: .26, spill: .2, lampGlow: .55, headGlow: .7, tailGlow: .6, fairy: .8,
  },
} satisfies Record<Light, unknown>;
type Palette = (typeof palettes)[Light];

const signColours = ["#f4efe2", "#f2c46d", "#e0584d", "#6fb5e6", "#9fe0b5", "#f39bb4", "#ffffff", "#5bd0c8", "#f08a5d"];

/** A vertical plane between two ground points. */
const plane = (a: XZ, b: XZ) => (u: number, y: number) => project(a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u);
/** The part u0..u1 of a face, re-parameterised to 0..1. */
const part = (at: (u: number, y: number) => Pt, u0: number, u1: number) => (u: number, y: number) => at(u0 + (u1 - u0) * u, y);

type Facade = {
  at: (u: number, y: number) => Pt;
  roof: number; seed: number; cols: number; body: string;
  glass?: boolean; // curtain wall (continuous glazing) rather than punched windows
  floor?: number; // storey height
  shop?: number; // height of the lit street level (0: none)
  warmFloors?: number; // lowest storeys lit as cafés or shops
  occupied?: number; // scales the share of storeys in use
  segs?: number; // subdivisions per unit of u, for curved faces
  shade?: (u: number) => number; // darkening across the face
};

function facade(paint: Paint, f: Facade, c: Palette, night: boolean) {
  const segs = f.segs ?? 1;
  const quad = (fill: string, u: number, v: number, y1: number, y2: number) => {
    const parts = Math.max(1, Math.ceil((v - u) * segs - 1e-9));
    for (let i = 0; i < parts; i++) {
      const a = u + ((v - u) * i) / parts, b = u + ((v - u) * (i + 1)) / parts;
      paint.add(fill, [f.at(a, y1), f.at(b, y1), f.at(b, y2), f.at(a, y2)]);
    }
  };
  const shaded = (hex: string, u: number) => (f.shade ? mix(hex, "#000000", f.shade(u)) : hex);
  const body = mix(f.body, "#000000", c.shade);
  const strips = f.shade ? 40 : 1;
  for (let i = 0; i < strips; i++) quad(shaded(body, (i + .5) / strips), i / strips, (i + 1) / strips, f.roof, GROUND);
  paint.flush();

  const shopH = f.shop ?? 46, shopTop = GROUND - shopH, fh = f.floor ?? 40;
  const rows = Math.max(1, Math.floor((shopTop - f.roof - 2) / fh));
  const top = shopTop - rows * fh;
  const ceilings: [number, number, number][] = [];
  const occupied = (f.occupied ?? 1) * c.occupied;
  for (let r = 0; r < rows; r++) {
    const y0 = top + r * fh;
    const warm = rows - r <= (f.warmFloors ?? 0);
    const busy = warm || rand(f.seed, r, 1) < occupied;
    const g1 = y0 + fh * (f.glass ? .14 : .28), g2 = y0 + fh * (f.glass ? .95 : .8);
    for (let col = 0; col < f.cols; col++) {
      const [u, v] = f.glass ? [(col + .06) / f.cols, (col + .94) / f.cols] : [(col + .2) / f.cols, (col + .8) / f.cols];
      const on = warm ? rand(f.seed, r, col + 300) < .88
        : busy ? noise(col * .55 + r * 7.3, f.seed) < c.lit
          : rand(f.seed, r, col + 200) < .03;
      let tone: string;
      if (on) {
        tone = warm ? pick(c.cafe, rand(f.seed, r, Math.floor(col / 2) + 50)) : pick(c.glassOn, rand(f.seed, r, Math.floor(col / 3) + 90));
        if (!warm && rand(f.seed, col, r + 7) < .3) tone = mix(tone, c.glassOff[0], .5);
        if (night || warm) ceilings.push([u, v, g1]);
      } else tone = shaded(pick(c.glassOff, noise(col * .3 + r * .45, f.seed + 11)), (col + .5) / f.cols);
      quad(tone, u, v, g1, g2);
    }
    quad(shaded(c.slab, .5), 0, 1, y0, y0 + 2.2);
  }
  paint.flush();
  for (const [u, v, g1] of ceilings) quad(c.cafeCeiling, u, v, g1, g1 + 1.6);
  quad(c.parapet, 0, 1, f.roof, f.roof + 2.5);
  paint.flush();

  if (shopH <= 0) return;
  // Street level: a sign band over each shop, some fronts bright, some dim, a few shuttered.
  const bays = Math.max(2, Math.round(f.cols / 2));
  const kinds: string[] = [];
  for (let bay = 0; bay < bays; bay++) {
    const u = bay / bays, v = (bay + 1) / bays, r = rand(f.seed, bay, 61);
    const kind = r < .14 ? "shut" : r < .5 ? "lit" : r < .74 ? "bright" : "dim";
    kinds.push(kind);
    quad(kind === "shut" ? "#1e2125" : mix(pick(signColours, rand(f.seed, bay, 62)), "#3a3e44", c.signDim), u, v, shopTop, shopTop + 9);
    const front = kind === "shut" ? c.shutter : kind === "dim" ? c.shopDim : kind === "bright" ? c.shopBright : pick(c.shopLit, rand(f.seed, bay, 63));
    quad(front, u + .05 / bays, v - .05 / bays, shopTop + 11, GROUND - 1);
  }
  paint.flush();
  quad("#0d0f12", 0, 1, shopTop + 9, shopTop + 11);
  for (let bay = 0; bay < bays; bay++) {
    const u = bay / bays, kind = kinds[bay];
    if (kind === "bright") quad("#5b4b3b", u + .35 / bays, u + .65 / bays, GROUND - 22, GROUND - 1);
    else if (kind === "shut") for (let y = shopTop + 14; y < GROUND - 2; y += 4) quad("#16181b", u + .05 / bays, u + .95 / bays, y, y + 1);
    else quad("#121417", u + .49 / bays, u + .51 / bays, shopTop + 11, GROUND - 1);
  }
  quad("#0b0c0e", 0, 1, GROUND - 1.5, GROUND);
  paint.flush();
}

/** A lit sign standing out from a street façade, square to the viewer: lettering is only blocks. */
function blade(paint: Paint, x1: number, x2: number, y1: number, y2: number, z: number, colour: string, style: number, c: Palette) {
  const [l, t] = project(x1, y1, z), [r, b] = project(x2, y2, z), w = r - l;
  const lit = mix(colour, "#3a3e44", c.signDim);
  paint.add("#0e1013", box(l - .8, t - .8, w + 1.6, b - t + 1.6));
  paint.add(style ? "#15181d" : lit, box(l, t, w, b - t));
  paint.flush();
  const ink = style ? lit : mix(lit, "#000000", .55);
  let i = 0;
  for (let y = t + w * .3; y < b - w * .75; y += w * 1.08) {
    const cw = w * (.5 + rand(z, i, 3) * .22), ch = w * (.55 + rand(z, i, 4) * .2);
    paint.add(ink, box(l + (w - cw) / 2, y, cw, ch));
    i++;
  }
  paint.flush();
}

/** A car seen from behind (tail lights) or the front (headlights), at depth z in the lane centred on x. */
function car(paint: Paint, glows: string[], x: number, z: number, front: boolean, colour: string, c: Palette) {
  const k = depth(z);
  const rect = (x1: number, y1: number, x2: number, y2: number) => {
    const [l, t] = project(x + x1, y1, z), [r, b] = project(x + x2, y2, z);
    return box(l, t, r - l, b - t);
  };
  paint.add(mix(colour, "#000000", .55), rect(-12, GROUND - 24, 12, GROUND - 14));
  paint.add(front ? "#2c3440" : "#111418", rect(-10.5, GROUND - 22.5, 10.5, GROUND - 15));
  paint.add(colour, rect(-16, GROUND - 15, 16, GROUND - 3));
  paint.add("#0a0b0d", rect(-15, GROUND - 4, -10, GROUND));
  paint.add("#0a0b0d", rect(10, GROUND - 4, 15, GROUND));
  paint.add(mix(colour, "#000000", .4), rect(-16, GROUND - 6, 16, GROUND - 3));
  const light = front ? "#fff3d6" : "#ff4236";
  paint.add(light, rect(-15, GROUND - 12.5, -9.5, GROUND - 9.5));
  paint.add(light, rect(9.5, GROUND - 12.5, 15, GROUND - 9.5));
  paint.add("#d9d6cc", rect(-4, GROUND - 9, 4, GROUND - 6));
  const [cx, cy] = project(x, GROUND - 11, z), [, ry] = project(x, GROUND, z);
  const glow = front ? "head" : "tail", alpha = front ? c.headGlow : c.tailGlow;
  glows.push(`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(26 * k)}" ry="${n(9 * k)}" fill="url(#${glow})" opacity="${alpha}"/>`
    + `<ellipse cx="${n(cx)}" cy="${n(ry + 7 * k)}" rx="${n(14 * k)}" ry="${n(8 * k)}" fill="url(#${glow})" opacity="${alpha * .5}"/>`);
}

/** Traffic signal on the kerb: an arm over the road with the vehicle head (red: the scramble is walking) and a pedestrian head (green). */
function signal(paint: Paint, glows: string[], x: number, z: number, arm: number, night: boolean) {
  const k = depth(z), [px, py] = onGround(x, z);
  paint.add("#14171b", box(px - 1.3 * k, py - 96 * k, 2.6 * k, 96 * k));
  const ax = Math.min(px, px + arm * k);
  paint.add("#14171b", box(ax, py - 93 * k, Math.abs(arm) * k, 2 * k));
  const hx = px + arm * k - 15 * k, hy = py - 98 * k;
  paint.add("#101215", box(hx, hy, 30 * k, 10 * k));
  paint.flush();
  paint.add("#26302a", box(hx + 3 * k, hy + 2.5 * k, 5 * k, 5 * k));
  paint.add("#3a3424", box(hx + 12.5 * k, hy + 2.5 * k, 5 * k, 5 * k));
  paint.add(night ? "#ff5040" : "#e8463a", box(hx + 22 * k, hy + 2.5 * k, 5 * k, 5 * k));
  const sx = px + (arm > 0 ? -12 : 3) * k, sy = py - 66 * k;
  paint.add("#101215", box(sx, sy, 9 * k, 17 * k));
  paint.flush();
  paint.add("#3a2523", box(sx + 1.5 * k, sy + 1.5 * k, 6 * k, 6 * k));
  paint.add(night ? "#5fe0b8" : "#52c3a2", box(sx + 1.5 * k, sy + 9 * k, 6 * k, 6 * k));
  paint.flush();
  glows.push(`<circle cx="${n(hx + 24.5 * k)}" cy="${n(hy + 5 * k)}" r="${n(10 * k)}" fill="url(#tail)" opacity=".7"/>`
    + `<circle cx="${n(sx + 4.5 * k)}" cy="${n(sy + 12 * k)}" r="${n(9 * k)}" fill="url(#green)" opacity=".6"/>`);
}

/** A street lamp on the kerb, its head reaching over the road. */
function lamp(paint: Paint, glows: string[], x: number, z: number, reach: number, c: Palette) {
  const k = depth(z), [px, py] = onGround(x, z);
  paint.add("#15181c", box(px - 1 * k, py - 112 * k, 2 * k, 112 * k));
  paint.add("#15181c", box(Math.min(px, px + reach * k), py - 112 * k, Math.abs(reach) * k, 1.6 * k));
  const hx = px + reach * k;
  paint.add("#f3e2bd", box(hx - 4 * k, py - 111 * k, 8 * k, 2.2 * k));
  glows.push(`<ellipse cx="${n(hx)}" cy="${n(py - 106 * k)}" rx="${n(24 * k)}" ry="${n(14 * k)}" fill="url(#warm)" opacity="${c.lampGlow}"/>`);
}

/** Zebra bars across a walking path from (x1, z1) to (x2, z2), laid out on the ground before projection. */
function zebra(paint: Paint, c: Palette, x1: number, z1: number, x2: number, z2: number, width: number, count: number) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  const nx = (-dz / len) * width / 2, nz = (dx / len) * width / 2;
  for (let i = 0; i < count; i++) {
    const t = i / count, u = (i + .52) / count;
    paint.add(c.stripe, ground([
      [x1 + dx * t + nx, z1 + dz * t + nz], [x1 + dx * t - nx, z1 + dz * t - nz],
      [x1 + dx * u - nx, z1 + dz * u - nz], [x1 + dx * u + nx, z1 + dz * u + nz],
    ]));
  }
}

/** A kerb: a light band of the given width along a ground polyline, on its right-hand side. */
function kerb(paint: Paint, line: XZ[], width: number, fill: string) {
  const normals = line.slice(1).map(([x, z], i) => {
    const [px, pz] = line[i], len = Math.hypot(x - px, z - pz);
    return [(z - pz) / len, -(x - px) / len];
  });
  const off = line.map(([x, z], i): XZ => {
    const a = normals[Math.max(0, i - 1)], b = normals[Math.min(normals.length - 1, i)];
    const nx = (a[0] + b[0]) / 2, nz = (a[1] + b[1]) / 2, l = Math.hypot(nx, nz) || 1;
    return [x + (nx / l) * width, z + (nz / l) * width];
  });
  for (let i = 0; i < line.length - 1; i++) paint.add(fill, ground([line[i], line[i + 1], off[i + 1], off[i]]));
}

// The rounded corner: a cylinder standing at the street mouth's right-hand corner.
const DRUM = { x: 1200, z: 200, r: 200, from: Math.PI, to: Math.PI + (110 * Math.PI) / 180 };
const drumAngle = (u: number) => DRUM.from + (DRUM.to - DRUM.from) * u;
const onDrum = (t: number, r = DRUM.r): XZ => [DRUM.x + r * Math.cos(t), DRUM.z + r * Math.sin(t)];
// Its neighbour's front, tangent to the cylinder, turns away to the right at 20°.
const TANGENT = onDrum(DRUM.to);
const RIGHT_END: XZ = [TANGENT[0] + 1900 * Math.cos(Math.PI / 9), TANGENT[1] + 1900 * Math.sin(Math.PI / 9)];
const arc = (r: number, from: number, to: number, steps = 16): XZ[] =>
  Array.from({ length: steps + 1 }, (_, i) => onDrum(from + ((to - from) * i) / steps, r));

type Block = { side: "left" | "right"; z0: number; z1: number; roof: number; seed: number; body: string; cols: number; glass?: boolean; end?: boolean; blades?: [z: number, y1: number, y2: number, colour: string][] };

// Buildings along the side street: x = 730 on the left, x = 1000 on the right. Roof is the top's y (smaller is taller).
const blocks: Block[] = [
  { side: "left", z0: 0, z1: 300, roof: 60, seed: 20, body: "#29313a", cols: 8, glass: true, end: false, blades: [[150, 470, 680, "#f4efe2"]] },
  { side: "left", z0: 320, z1: 820, roof: 180, seed: 21, body: "#2b3036", cols: 9, blades: [[420, 400, 650, "#e9eef2"], [700, 430, 620, "#f08a5d"]] },
  { side: "left", z0: 840, z1: 1350, roof: 120, seed: 22, body: "#30343a", cols: 9, glass: true, blades: [[920, 330, 610, "#6cc3e8"], [1220, 380, 630, "#f2d36b"]] },
  { side: "left", z0: 1370, z1: 2000, roof: 240, seed: 23, body: "#2a2f34", cols: 10, blades: [[1520, 430, 650, "#ef6f7d"]] },
  { side: "left", z0: 2020, z1: 2900, roof: 140, seed: 24, body: "#2d333a", cols: 12, glass: true, blades: [[2250, 300, 610, "#9fe0b5"]] },
  { side: "right", z0: 150, z1: 640, roof: 20, seed: 30, body: "#2b3138", cols: 9, glass: true, end: false },
  { side: "right", z0: 660, z1: 1100, roof: 140, seed: 31, body: "#2f3439", cols: 8, blades: [[700, 380, 650, "#f39bb4"], [990, 350, 630, "#f4efe2"]] },
  { side: "right", z0: 1120, z1: 1500, roof: 80, seed: 32, body: "#283039", cols: 7, glass: true, blades: [[1200, 260, 620, "#5bd0c8"]] },
  { side: "right", z0: 1520, z1: 2200, roof: 200, seed: 33, body: "#2c3136", cols: 10, blades: [[1620, 380, 640, "#f2c46d"], [2020, 400, 640, "#e0584d"]] },
  { side: "right", z0: 2220, z1: 3100, roof: 160, seed: 34, body: "#2a3037", cols: 11, glass: true, blades: [[2500, 320, 630, "#86b8dc"]] },
  { side: "right", z0: 3120, z1: 4300, roof: 240, seed: 35, body: "#272c32", cols: 12 },
];

function streetBlock(paint: Paint, b: Block, c: Palette, night: boolean) {
  const x = b.side === "left" ? 730 : 1000;
  if (b.end !== false) {
    // The end towards the crossing, square-on; it shows where the block rises above its nearer neighbour.
    const back = b.side === "left" ? x - 240 : x + 240;
    facade(paint, { at: plane([Math.min(x, back), b.z0], [Math.max(x, back), b.z0]), roof: b.roof, seed: b.seed + 100, cols: 7, body: b.body, glass: b.glass, shop: 0 }, c, night);
  }
  facade(paint, { at: plane([x, b.z0], [x, b.z1]), roof: b.roof, seed: b.seed, cols: b.cols, body: b.body, glass: b.glass, shop: 46, warmFloors: b.z0 < 400 ? 1 : 0 }, c, night);
  for (const [z, y1, y2, colour] of b.blades ?? []) {
    const [x1, x2] = b.side === "left" ? [x + 3, x + 29] : [x - 29, x - 3];
    blade(paint, x1, x2, y1, y2, z, colour, Math.round(rand(z, 9)), c);
  }
}

/** The broad glazed building on the left (QFRONT), square to the viewer: dark glass, the photo screen, lit storeys and its entrance. */
function screenBuilding(paint: Paint, c: Palette, night: boolean) {
  const L = 300, R = 730, ROOF = 220, CAFE = 622, SIGN = 704, SHOP = 718;
  const S = SCREENS, B = { x: S.x, y: S.y, w: S.w, h: screensHeight() }, cab = { x: B.x - 10, y: B.y - 10, w: B.w + 20, h: B.h + 20 };
  const cols = 20, cw = (R - L) / cols;

  paint.add(mix("#20272f", "#000000", c.shade), box(L, ROOF, R - L, GROUND - ROOF));
  paint.flush();
  // Upper storeys: reflections in broad patches, a few offices still lit, most of it dark.
  for (let r = 0; r < 10; r++) {
    const y0 = ROOF + 2 + r * 40, used = rand(r, 70) < (night ? .55 : .35);
    for (let col = 0; col < cols; col++) {
      const on = used && noise(col * .4 + r * 5.1, 71) > (night ? .55 : .68);
      const tone = on ? pick(c.glassOn, rand(r, Math.floor(col / 4), 72)) : pick(c.glassOff, noise(col * .18 + r * .2, 73));
      paint.add(tone, box(L + col * cw + .7, y0 + 5, cw - 1.4, 33));
    }
  }
  paint.flush();
  for (let r = 0; r <= 10; r++) paint.add(c.slab, box(L, ROOF + r * 40, R - L, 2.6));
  // Two lit storeys under the film: cafés and a shop, each bay its own warmth, ceiling lights and people at the glass.
  const people: string[] = [];
  for (let s = 0; s < 2; s++) {
    const y0 = CAFE + s * 41;
    for (let bay = 0; bay < 10; bay++) {
      const x0 = L + bay * 43, v = rand(bay, s, 74);
      const tone = s === 1 && bay >= 6 && bay <= 8 ? (night ? "#e3ecef" : "#cfd8db") : v < .12 ? mix(c.cafe[0], "#000000", .45) : pick(c.cafe, rand(bay, s, 75));
      paint.add(tone, box(x0 + .7, y0 + 3, 41.6, 36));
    }
    for (let i = 0; i < 26; i++) {
      if (rand(i, s, 76) < .35) continue;
      const x = L + 8 + rand(i, s, 77) * (R - L - 16), h = 9 + rand(i, s, 78) * 3;
      people.push(`M${n(x - 4)} ${n(y0 + 39)}L${n(x - 3.6)} ${n(y0 + 39 - h + 3)}Q${n(x)} ${n(y0 + 39 - h)} ${n(x + 3.6)} ${n(y0 + 39 - h + 3)}L${n(x + 4)} ${n(y0 + 39)}Z`
        + `M${n(x + 2.4)} ${n(y0 + 39 - h - 2.6)}a2.4 2.4 0 1 0 -4.8 0a2.4 2.4 0 1 0 4.8 0`);
    }
  }
  paint.flush();
  for (let s = 0; s < 2; s++) paint.add(c.cafeCeiling, box(L, CAFE + s * 41 + 3, R - L, 1.8));
  paint.flush();
  paint.raw(`<path fill="${c.silhouette}" opacity=".75" d="${people.join("")}"/>`);
  // Mullions over the whole front, and a lit edge up the corner.
  for (let col = 1; col < cols; col++) paint.add(c.mullion, box(L + col * cw - .6, ROOF, 1.2, SIGN - ROOF));
  paint.add(c.parapet, box(L, ROOF - 3, R - L, 3));
  paint.add(night ? "#d8ecf6" : "#a9bcc7", box(R - 2.4, ROOF, 2.4, SIGN - ROOF));
  paint.flush();
  // Reflections of the sky across the glass.
  paint.raw(`<rect x="${L}" y="${ROOF}" width="${R - L}" height="${CAFE - ROOF}" fill="url(#reflection)"/>`);

  // The sign band over the street, and the entrance below the film.
  paint.add("#0f1216", box(L, SIGN, R - L, SHOP - SIGN));
  paint.add(mix("#22357a", "#3a3e44", c.signDim * .6), box(585, SIGN + 2, 138, SHOP - SIGN - 4));
  paint.add(mix("#d79a3c", "#3a3e44", c.signDim), box(320, SIGN + 3, 92, SHOP - SIGN - 6));
  paint.flush();
  for (let i = 0; i < 7; i++) paint.add("#f4f6fb", box(596 + i * 17.5, SIGN + 4.5, 10 + rand(i, 79) * 3, 5));
  for (let bay = 0; bay < 10; bay++) {
    const x0 = L + bay * 43, entrance = bay >= 5 && bay <= 7;
    paint.add(entrance ? c.shopBright : bay === 1 ? c.shopDim : pick(c.shopLit, rand(bay, 80)), box(x0 + 1, SHOP + 1, 41, GROUND - SHOP - 1));
  }
  paint.flush();
  for (let bay = 0; bay < 10; bay++) {
    const x0 = L + bay * 43;
    paint.add("#15181c", box(x0 - .8, SHOP, 1.6, GROUND - SHOP));
    if (bay >= 5 && bay <= 7) paint.add("#6a5947", box(x0 + 13, GROUND - 26, 17, 26));
  }
  paint.add("#0b0c0e", box(L, GROUND - 1.5, R - L, 1.5));
  paint.flush();

  // The screen's glow on the glass around it, then its cabinet (the photos themselves are HTML).
  paint.raw(`<ellipse cx="${B.x + B.w / 2}" cy="${B.y + B.h / 2}" rx="290" ry="210" fill="url(#screen)"/>`);
  paint.add("#06080b", box(cab.x, cab.y, cab.w, cab.h));
  paint.add("#5d6772", box(cab.x, cab.y, cab.w, 1.4));
  paint.add("#3a424b", box(cab.x, cab.y, 1.4, cab.h));
  paint.add("#000000", box(B.x - 1, B.y - 1, B.w + 2, B.h + 2));
  paint.flush();
}

/** The rounded corner: a pale drum, its lit crown band with the 109 lettering, and the cabinet for the film. */
function roundCorner(paint: Paint, glows: string[], c: Palette, night: boolean) {
  const at = (u: number, y: number) => { const [x, z] = onDrum(drumAngle(u)); return project(x, y, z); };
  // Lit from the crossing and the film at the front left; darker as it turns away up the street and to the right.
  const shade = (u: number) => { const t = drumAngle(u); return .04 + .5 * (1 - (-.6 * Math.cos(t) - .8 * Math.sin(t))); };
  // A pale panelled drum with punched windows, as in the author's photo (not dark glass).
  const TOP = 40;
  facade(paint, { at, roof: TOP, seed: 40, cols: 18, body: night ? "#8d939c" : "#7d838b", floor: 36, shop: 56, warmFloors: 1, segs: 40, shade }, c, night);
  const strip = (fill: (u: number) => string, u0: number, u1: number, y1: number, y2: number, steps = 40) => {
    for (let i = 0; i < steps; i++) {
      const a = u0 + ((u1 - u0) * i) / steps, b = u0 + ((u1 - u0) * (i + 1)) / steps;
      paint.add(fill((a + b) / 2), [at(a, y1), at(b, y1), at(b, y2), at(a, y2)]);
    }
  };
  // The crown: a lit white band round the top carrying the 109 lettering along the curve, an LED ring under it.
  const ring = ["#e86a9a", "#f2b8cf", "#7fd0ea", "#f6f0e2", "#b991e8"].map((hex) => mix(hex, "#3a3e44", c.signDim));
  strip(() => "#0c0e11", 0, 1, TOP + 4, TOP + 62);
  paint.flush();
  strip((u) => mix(night ? "#f4f6fa" : "#d9dce2", "#000000", shade(u) * .7), 0, 1, TOP + 6, TOP + 44, 60);
  strip((u) => mix(pick(ring, noise(u * 6, 41)), "#000000", shade(u) * .8), 0, 1, TOP + 47, TOP + 60, 60);
  paint.flush();
  // The lettering sits where the band faces the crossing, so it is drawn flat there.
  const [lx, ly] = at(.74, TOP + 37);
  paint.raw(`<text x="${n(lx)}" y="${n(ly)}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-style="italic" font-weight="800" font-size="34" letter-spacing="3" fill="${night ? "#e0457a" : "#b84a6c"}">109</text>`);
  // Vertical light fins where the curve turns away, so the roundness reads beside the photo column.
  const fin = night ? "#e9f3ff" : "#b8c6d2";
  for (const u of [.07, .16]) strip(() => fin, u, u + .008, TOP + 70, 696, 1);
  paint.flush();
  // The film's tall screen (HTML) on brackets off the curve, with its light on the drum and the pavement.
  const B = BILLBOARD;
  paint.raw(`<ellipse cx="${B.x + B.w / 2}" cy="${B.y + B.h / 2}" rx="190" ry="${B.h * .7}" fill="url(#screen)"/>`);
  for (let i = 0; i < 5; i++) paint.add("#0d0f12", box(B.x - 16, B.y + 14 + (i * (B.h - 28)) / 4, B.w + 32, 3));
  paint.add("#07090c", box(B.x - 8, B.y - 8, B.w + 16, B.h + 16));
  paint.add("#59636e", box(B.x - 8, B.y - 8, B.w + 16, 1.4));
  paint.add("#3a424b", box(B.x - 8, B.y - 8, 1.4, B.h + 16));
  paint.add("#000000", box(B.x - 1, B.y - 1, B.w + 2, B.h + 2));
  paint.flush();
  glows.push(`<ellipse cx="${n(B.x + B.w / 2)}" cy="${GROUND + 14}" rx="130" ry="18" fill="url(#warm)" opacity="${c.lampGlow * .8}"/>`);
}

/** The rounded corner's neighbours, turning away to the right: a big screen, a tall block, then a longer one. */
function rightFront(paint: Paint, c: Palette, night: boolean) {
  const face = plane(TANGENT, RIGHT_END);
  const C = part(face, .455, 1), B = part(face, .205, .45), A = part(face, 0, .2);
  facade(paint, { at: C, roof: 110, seed: 43, cols: 20, body: "#2a3037", glass: true, warmFloors: 1 }, c, night);
  facade(paint, { at: B, roof: -40, seed: 42, cols: 11, body: "#30353b", shop: 50 }, c, night);
  // A vertical sign down the tall block's near edge.
  const sign = mix("#7fd4f0", "#3a3e44", c.signDim);
  paint.add("#0e1013", [B(.03, 196), B(.085, 196), B(.085, 566), B(.03, 566)]);
  paint.add(sign, [B(.04, 200), B(.075, 200), B(.075, 562), B(.04, 562)]);
  facade(paint, { at: A, roof: 60, seed: 41, cols: 13, body: "#2c333b", glass: true, shop: 56, warmFloors: 1 }, c, night);
  // A large advertising screen low on the corner building's front, clear of the film (abstract light, no text).
  const ad = ["#c9417a", "#e86a9a", "#8b6fd6", "#4fb3d9", "#f2b8cf", "#8b6fd6"].map((hex) => mix(hex, "#3a3e44", c.signDim * .7));
  paint.add("#0c0e11", [A(.335, 458), A(.9, 458), A(.9, 618), A(.335, 618)]);
  paint.add(mix("#d9457a", "#3a3e44", c.signDim), [A(.345, 463), A(.89, 463), A(.89, 613), A(.345, 613)]);
  paint.flush();
  for (let i = 0; i < 12; i++) {
    const u0 = .355 + (i * .525) / 12, u1 = u0 + .525 / 12;
    paint.add(pick(ad, noise(i * .5, 44)), [A(u0, 468), A(u1, 468), A(u1, 608), A(u0, 608)]);
  }
  paint.flush();
  paint.add(night ? "#fff1f7" : "#e8d8df", [A(.5, 500), A(.66, 500), A(.66, 570), A(.5, 570)]);
  paint.flush();
}

/** The left-hand building's other face, turning away to the left, and the lower block beyond it. */
function leftFront(paint: Paint, c: Palette, night: boolean) {
  const face = plane([-1300, 600], [300, 0]);
  facade(paint, { at: part(face, 0, .42), roof: 330, seed: 51, cols: 14, body: "#2a2f35", warmFloors: 1 }, c, night);
  facade(paint, { at: part(face, .43, .73), roof: 390, seed: 52, cols: 10, body: "#2e3338", shop: 46 }, c, night);
  facade(paint, { at: part(face, .74, 1), roof: 220, seed: 53, cols: 10, body: "#252c34", glass: true, shop: 56, warmFloors: 2, occupied: .6 }, c, night);
}

// People: a standing and a walking figure (coat colour inherited from each <use>).
const figures = (c: Palette) =>
  `<g id="s"><path d="M-4.4 -12L-4.2 0L-2.9 0L-2.4 -9L-1.9 0L-.6 0L-.3 -12Z" fill="${c.legs}"/><path d="M-6 -12L-5.4 -22L-3.2 -25L-.8 -25L1.2 -22L1.6 -12Z"/><circle cx="-2.2" cy="-28" r="3.1" fill="${c.head}"/></g>`
  + `<g id="w"><path d="M-1 -11L-.4 0L-1.8 0L-3 -9L-4 0L-5.2 0L-4.6 -12Z" fill="${c.legs}"/><path d="M-6 -12L-5 -22L-3 -25L0 -25L2 -21L2 -11Z"/><circle cx="-2" cy="-28" r="3.2" fill="${c.head}"/></g>`;

type Item = { y: number; markup: string };

function crowd(c: Palette): Item[] {
  const items: Item[] = [];
  let i = 0;
  const add = (x: number, z: number, kind: "s" | "w", dir?: number) => {
    const [px, py] = onGround(x, z);
    i++;
    const k = .8 * depth(z) * (.88 + rand(i, 3) * .24), d = dir ?? (rand(i, 5) > .5 ? 1 : -1);
    items.push({ y: py, markup: `<use href="#${kind}" transform="translate(${n(px)} ${n(py)}) scale(${(d * k).toFixed(3)} ${k.toFixed(3)})" fill="${pick(c.coats, rand(i, 8))}"/>` });
  };
  const spread = (seed: number, j: number, axis: number) => rand(seed, j, axis) + rand(seed, j, axis + 1) - 1; // -1..1, peaked
  /** A loose group around (x, z). */
  const group = (seed: number, x: number, z: number, rx: number, rz: number, count: number, walking: number, dir?: number) => {
    for (let j = 0; j < count; j++) add(x + spread(seed, j, 1) * rx, z + spread(seed, j, 3) * rz, rand(seed, j, 5) < walking ? "w" : "s", dir);
  };

  // Waiting at the kerbs: thick at the corners where the crossings land, thin between.
  group(1, 690, -24, 60, 15, 70, .1);
  group(2, 530, -22, 70, 14, 34, .15);
  group(3, 395, -26, 45, 13, 30, .1);
  group(4, 240, 25, 70, 12, 14, .3);
  group(5, 745, 120, 12, 70, 12, .5);
  for (let j = 0; j < 90; j++) {
    // Round the rounded corner's pavement, bunched where the crossings start.
    const t = drumAngle(rand(6, j, 1)), bunch = Math.exp(-(((t - 4.35) / .25) ** 2)) + .8 * Math.exp(-(((t - 3.45) / .15) ** 2));
    if (rand(6, j, 2) > .25 + bunch) continue;
    const [x, z] = onDrum(t, 158 + rand(6, j, 3) * 24);
    add(x, z, rand(6, j, 4) < .15 ? "w" : "s");
  }
  group(7, 1360, 35, 70, 12, 26, .2);
  group(8, 1600, 130, 90, 12, 14, .3);
  // Down the side street, small with distance, in twos and threes.
  for (let j = 0; j < 22; j++) {
    const z = 300 + j * 120 + rand(j, 11) * 60;
    group(20 + j, 745, z, 6, 20, 1 + Math.floor(rand(j, 12) * 3), .7);
    group(60 + j, 983, z + 40, 6, 20, 1 + Math.floor(rand(j, 13) * 3), .7);
  }
  // Crossing, in clumps rather than an even spread.
  const along = (seed: number, x1: number, z1: number, x2: number, z2: number, width: number, count: number) => {
    const dir = Math.sign(project(x2, GROUND, z2)[0] - project(x1, GROUND, z1)[0]) || 1;
    for (let j = 0; j < count; j++) {
      const t = rand(seed, j, 1);
      if (noise(t * 7, seed) < .42) continue;
      const side = spread(seed, j, 2) * width / 2;
      const len = Math.hypot(x2 - x1, z2 - z1), nx = -(z2 - z1) / len, nz = (x2 - x1) / len;
      add(x1 + (x2 - x1) * t + nx * side, z1 + (z2 - z1) * t + nz * side, "w", rand(seed, j, 6) < .7 ? dir : -dir);
    }
  };
  along(100, 410, -60, 400, -980, 110, 46);
  along(101, 1300, -20, 1320, -980, 100, 40);
  along(102, 480, -955, 1250, -955, 70, 34);
  along(103, 480, -80, 1230, -890, 70, 40);
  along(104, 1230, -80, 480, -890, 70, 36);
  along(105, 770, 40, 990, 40, 50, 12);
  group(106, 870, -480, 120, 90, 46, .85);
  group(107, 640, -300, 70, 60, 18, .8);
  group(108, 1080, -650, 80, 60, 20, .8);
  for (let j = 0; j < 30; j++) add(500 + rand(j, 109) * 720, -120 - rand(j, 110) * 820, "w");
  // The scramble itself, packed as in the author's photo: a dense mass over the whole crossing, thicker in the middle.
  for (let j = 0; j < 1400; j++) {
    const x = 400 + rand(j, 130) * 940, z = -40 - rand(j, 131) * 940;
    const edge = Math.min(x - 400, 1340 - x, -40 - z, z + 980) / 160;
    if (rand(j, 132) > .45 + Math.min(edge, 1) * .55) continue;
    add(x, z, rand(j, 133) < .85 ? "w" : "s");
  }
  // The near kerbs, close enough to be cut by the frame.
  group(111, 300, -1060, 110, 30, 16, .2);
  group(112, 1420, -1050, 120, 30, 16, .2);
  return items;
}

/** A street tree in front of the left-hand building, with a few small lights in it. */
function tree(c: Palette): Item {
  const k = depth(-150), [bx, by] = onGround(190, -150);
  const blobs: [number, number, number][] = [[0, -250, 80], [-70, -215, 66], [75, -220, 70], [-120, -160, 52], [120, -165, 55], [-40, -300, 58],
    [50, -295, 56], [0, -180, 70], [-90, -270, 44], [100, -275, 46], [-150, -205, 36], [150, -210, 38], [10, -335, 34]];
  const parts = blobs.map(([dx, dy, r], j) =>
    `<circle cx="${n(bx + dx * k)}" cy="${n(by + dy * k)}" r="${n(r * k)}" fill="${pick(c.foliage, rand(j, 120))}"/>`).join("");
  const lights = Array.from({ length: 34 }, (_, j) => {
    const a = rand(j, 121) * Math.PI * 2, d = Math.sqrt(rand(j, 122)) * 120;
    return `<circle cx="${n(bx + Math.cos(a) * d * 1.2 * k)}" cy="${n(by + (-240 + Math.sin(a) * d * .7) * k)}" r="${n(1.3 * k)}"/>`;
  }).join("");
  return {
    y: by,
    markup: `<path fill="#141210" d="M${n(bx - 5 * k)} ${n(by)}L${n(bx - 3 * k)} ${n(by - 150 * k)}L${n(bx - 40 * k)} ${n(by - 210 * k)}L${n(bx - 36 * k)} ${n(by - 214 * k)}L${n(bx)} ${n(by - 172 * k)}L${n(bx + 42 * k)} ${n(by - 220 * k)}L${n(bx + 46 * k)} ${n(by - 216 * k)}L${n(bx + 4 * k)} ${n(by - 150 * k)}L${n(bx + 5 * k)} ${n(by)}Z"/>`
      + parts + `<g fill="#ffd796" opacity="${c.fairy}">${lights}</g>`,
  };
}

function city(light: Light) {
  const c = palettes[light];
  const night = light === "night";
  const paint = new Paint();
  const glows: string[] = [];
  const [s0, s1, s2, s3] = c.sky;
  const radial = (id: string, colour: string, opacity = 1) =>
    `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;

  paint.raw(`<defs>`
    + `<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="-700" x2="0" y2="${HORIZON + 20}"><stop offset="0" stop-color="${s0}"/><stop offset=".55" stop-color="${s1}"/><stop offset=".85" stop-color="${s2}"/><stop offset="1" stop-color="${s3}"/></linearGradient>`
    + radial("haze", "#8a6f62", c.haze) + radial("cloud", c.cloud, c.cloudOpacity)
    + `<linearGradient id="road" gradientUnits="userSpaceOnUse" x1="0" y1="${HORIZON}" x2="0" y2="1300"><stop offset="0" stop-color="${c.asphalt[0]}"/><stop offset="1" stop-color="${c.asphalt[1]}"/></linearGradient>`
    + radial("screen", "#cfe0ee", c.screenGlow)
    + `<linearGradient id="spill" gradientUnits="userSpaceOnUse" x1="0" y1="${GROUND}" x2="0" y2="960"><stop offset="0" stop-color="#e6ecf2" stop-opacity="${c.spill}"/><stop offset="1" stop-color="#e6ecf2" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="shopSpill" gradientUnits="userSpaceOnUse" x1="0" y1="${GROUND}" x2="0" y2="${GROUND + 40}"><stop offset="0" stop-color="#ffd9a0" stop-opacity="${c.spill * 1.4}"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="reflection" gradientUnits="userSpaceOnUse" x1="300" y1="220" x2="730" y2="620"><stop offset="0" stop-color="#c9d6e2" stop-opacity=".1"/><stop offset=".35" stop-color="#c9d6e2" stop-opacity="0"/><stop offset=".55" stop-color="#c9d6e2" stop-opacity=".05"/><stop offset=".7" stop-color="#c9d6e2" stop-opacity="0"/></linearGradient>`
    + radial("warm", "#ffd59a") + radial("head", "#fff4dc") + radial("tail", "#ff3a2e") + radial("green", "#5fe0b8")
    + figures(c) + `</defs>`);

  // Overcast sky, the city's glow low over the street.
  paint.raw(`<rect x="-3000" y="-3000" width="8000" height="${3000 + HORIZON + 60}" fill="url(#sky)"/>`
    + `<ellipse cx="850" cy="${HORIZON - 20}" rx="1100" ry="230" fill="url(#haze)"/>`
    + [[300, -300, 600, 80], [1100, -200, 700, 90], [700, 40, 520, 60], [1450, 120, 460, 55], [-100, 200, 520, 60], [900, 330, 420, 40]]
      .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#cloud)"/>`).join(""));

  // Distant blocks and two far towers, seen over the street and the lower roofs.
  for (let j = 0; j < 72; j++) {
    const x = -600 + j * 38 + rand(j, 1) * 12, w = 28 + rand(j, 2) * 40, top = HORIZON - 150 + rand(j, 3) * 100;
    paint.add(c.far, box(x, top, w, HORIZON + 60 - top));
  }
  paint.flush();
  for (let j = 0; j < 72; j++) {
    const x = -600 + j * 38 + rand(j, 1) * 12, top = HORIZON - 150 + rand(j, 3) * 100;
    for (let r = 0; r < 14; r++) for (let col = 0; col < 3; col++) {
      if (rand(j, r, col + 30) < c.farLit) paint.add(c.farWindow, box(x + 4 + col * 8, top + 5 + r * 8, 3.5, 2.4));
    }
  }
  for (const [x, top, w, seed] of [[870, 236, 36, 1], [935, 330, 26, 2], [1420, 60, 44, 3]]) {
    paint.add(c.near, box(x, top, w, HORIZON + 60 - top));
    for (let r = 0; r < 60; r++) for (let col = 0; col < 4; col++) {
      if (rand(seed, r, col) < c.farLit * 1.5) paint.add(c.farWindow, box(x + 3 + col * (w - 6) / 4, top + 6 + r * 7, (w - 6) / 4 - 2.5, 2.6));
    }
    paint.add(night ? "#ff4d42" : "#c0463f", box(x + w / 2 - 2, top - 4, 4, 4));
  }
  paint.flush();

  // The ground: asphalt, pavements, kerbs and road markings.
  paint.raw(`<rect x="-3000" y="${HORIZON}" width="8000" height="3000" fill="url(#road)"/>`);
  const leftKerb: XZ[] = [[-1316, 558], [283, -45], [760, -45], [760, 4300]];
  const rightKerb: XZ[] = [[965, 4300], [965, 150], ...arc(185, DRUM.from, DRUM.to), [RIGHT_END[0] + 12, RIGHT_END[1] - 33]];
  paint.add(c.pavement, ground([[-1300, 600], [300, 0], [730, 0], [730, 4300], ...[...leftKerb].reverse()]));
  paint.add(c.pavement, ground([[1000, 4300], [1000, 150], ...arc(DRUM.r, DRUM.from, DRUM.to), RIGHT_END, ...[...rightKerb].reverse()]));
  paint.add(c.pavement, ground([[-3000, -1000], [470, -1000], [470, -1400], [-3000, -1400]]));
  paint.add(c.pavement, ground([[1250, -1000], [4000, -1000], [4000, -1400], [1250, -1400]]));
  paint.flush();
  kerb(paint, leftKerb, 4, c.kerb);
  kerb(paint, rightKerb, 4, c.kerb);
  kerb(paint, [[470, -1400], [470, -1000], [-3000, -1000]], 4, c.kerb);
  kerb(paint, [[4000, -1000], [1250, -1000], [1250, -1400]], 4, c.kerb);
  // Centre line, lane dashes, the stop line for oncoming traffic and arrows in the outbound lanes.
  paint.add(c.centre, ground([[861, 96], [864, 96], [864, 4300], [861, 4300]]));
  for (const x of [811, 914]) for (let z = 110; z < 4300; z += 84) paint.add(c.lane, ground([[x - 1.2, z], [x + 1.2, z], [x + 1.2, z + 40], [x - 1.2, z + 40]]));
  paint.add(c.stripe, ground([[864, 86], [965, 86], [965, 95], [864, 95]]));
  for (const x of [785, 836]) {
    paint.add(c.lane, ground([[x - 2.5, 110], [x + 2.5, 110], [x + 2.5, 160], [x + 8, 160], [x, 190], [x - 8, 160], [x - 2.5, 160]]));
  }
  // The crossings: across the street mouth, left, right, near, and the diagonal X.
  zebra(paint, c, 760, 40, 1000, 40, 56, 12);
  zebra(paint, c, 410, -50, 405, -995, 120, 26);
  zebra(paint, c, 1300, 0, 1320, -995, 110, 26);
  zebra(paint, c, 470, -955, 1250, -955, 80, 30);
  zebra(paint, c, 480, -70, 1230, -890, 64, 26);
  zebra(paint, c, 1230, -70, 480, -890, 64, 26);
  paint.flush();
  // Light on the ground: the film's, and the shops' along the kerbs.
  paint.raw(`<path fill="url(#spill)" d="M${ground([[1010, -20], [1250, -20], [1340, -700], [920, -700]]).map((p) => p.map(n).join(" ")).join("L")}Z"/>`
    + `<path fill="url(#shopSpill)" d="M${ground([[-1300, 600], [300, 0], [760, 0], [760, -60], [283, -60], [-1316, 540]]).map((p) => p.map(n).join(" ")).join("L")}Z"/>`
    + `<path fill="url(#shopSpill)" d="M${ground([...arc(150, DRUM.from, DRUM.to), RIGHT_END, [RIGHT_END[0] + 20, RIGHT_END[1] - 60], ...arc(205, DRUM.to, DRUM.from)]).map((p) => p.map(n).join(" ")).join("L")}Z"/>`);

  // The street's far end: the OIOI tower across it, and a low block beyond.
  facade(paint, { at: plane([700, 4300], [1150, 4300]), roof: 300, seed: 60, cols: 10, body: "#262b31", shop: 40 }, c, night);
  facade(paint, { at: plane([590, 3000], [935, 3000]), roof: -280, seed: 61, cols: 12, body: "#2a2f36", glass: true, shop: 46 }, c, night);
  {
    const [l, t] = project(620, -250, 3000), [r, b] = project(905, -165, 3000), k = depth(3000);
    paint.add("#0d0f12", box(l - 2, t - 2, r - l + 4, b - t + 4));
    paint.add(night ? "#f5f1ea" : "#c9c5be", box(l, t, r - l, b - t));
    paint.flush();
    paint.raw(`<text x="${n((l + r) / 2)}" y="${n(b - (b - t) * .2)}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-weight="800" font-size="${n(64 * k)}" letter-spacing="${n(4 * k)}" fill="${night ? "#e5242f" : "#b8333a"}">OIOI</text>`);
  }

  // The side street's blocks, far to near, then its traffic and street furniture.
  for (const b of [...blocks].sort((p, q) => q.z0 - p.z0)) streetBlock(paint, b, c, night);
  const cars: [x: number, z: number, front: boolean, colour: string][] = [
    [889, 125, true, "#d8d6d0"], [940, 140, true, "#d9b23a"], [889, 215, true, "#1d2126"], [940, 245, true, "#8d9399"], [889, 320, true, "#2c4a3f"],
    [940, 400, true, "#d8d6d0"], [889, 520, true, "#5a5f66"], [940, 690, true, "#d9b23a"], [889, 900, true, "#c9c7c0"], [940, 1250, true, "#2a2d33"],
    [889, 1650, true, "#d8d6d0"], [940, 2150, true, "#8d9399"], [889, 2700, true, "#d8d6d0"],
    [785, 420, false, "#3b4048"], [836, 560, false, "#d8d6d0"], [785, 840, false, "#9a2f2c"], [836, 1050, false, "#1d2126"], [785, 1420, false, "#d9b23a"],
    [836, 1800, false, "#c9c7c0"], [785, 2300, false, "#3b4048"], [836, 2850, false, "#d8d6d0"],
  ];
  for (const [x, z, front, colour] of cars.sort((p, q) => q[1] - p[1])) car(paint, glows, x, z, front, colour, c);
  for (const z of [2550, 1850, 1150, 450]) {
    lamp(paint, glows, 752, z, 22, c);
    lamp(paint, glows, 978, z, -22, c);
  }

  // The near buildings: the right-hand front, the rounded corner, the left-hand faces and the film's building.
  rightFront(paint, c, night);
  roundCorner(paint, glows, c, night);
  leftFront(paint, c, night);
  screenBuilding(paint, c, night);
  signal(paint, glows, 745, -28, 58, night);
  signal(paint, glows, 1003, 30, -60, night);

  // People and the tree, nearest last.
  const items = [...crowd(c), tree(c)].sort((p, q) => p.y - q.y);
  paint.raw(items.map((item) => item.markup).join(""));
  paint.raw(glows.join(""));
  return paint.toString();
}

const cache = new Map<Light, string>();

export function shibuyaSvg(light: Light, frame: Frame) {
  if (!cache.has(light)) cache.set(light, city(light));
  const [x, y, w, h] = FRAMES[frame];
  return `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid meet">${cache.get(light)}</svg>`;
}
