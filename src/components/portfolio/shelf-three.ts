import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ShelfItem, ShelfObject } from "./shelf-objects";

// The Bookshelf drawn by Three.js (author decision, 28 December 2026, chosen over a CSS 3D prototype). The DOM shelf keeps its layout, links, hover, focus,
// scrolling and accessibility exactly as before; this draws modelled objects over it, each where its DOM object stands,
// in one WebGL canvas per shelf (pointer-events: none). The camera is a real eye at the middle of the window, at
// EYE_DISTANCE in front of the page, with an off-axis frustum whose window is the canvas, so every object lines up with
// its DOM box at its front face while the whole shelf is seen in one true perspective: shelves below the middle show
// their tops and plank, shelves above show undersides, and objects to either side show their sides.
// World units are CSS pixels; x right, y up (negated screen y), z towards the viewer; the front of every spine is z = 0.
// Lighting: a key light from the front left (shadows on the plank and the wall), a soft room environment, and, while a
// mouse is over the shelf, the key swings to come from the pointer and a small light sits at it. Frames are drawn only
// when something changed (scroll, resize, pointer, hover, a tip animating).

/** Distance of the eye from the page (CSS px). The CSS shelf used 1100 with the eye's movement scaled by .8. */
const EYE_DISTANCE = 1400;
/** Depth of each object (base px, before /reading's zoom), as in drawn-shelf.css. */
const DEPTH: Record<ShelfObject, number> = { hardback: 66, ledger: 66, binder: 66, paperback: 54 };
/** Plank: how far its front edge stands in front of the spines, its thickness, and the gap behind the deepest object. */
const PLANK_SET = 12, PLANK_THICK = 13, WALL_GAP = 6;
/** How far a pointed-at object tips its top towards the viewer (radians), and how fast (ms time constant). */
const TIP = .36, TIP_MS = 70;
const LIGHT_LAG_MS = 90, LIGHT_FADE_MS = 260;

type Fonts = { serif: string; mono: string; sans: string };

export type MountOptions = {
  /** The .drawn-shelf root: the canvas is placed in it and pointer events are read from it. */
  root: HTMLElement;
  /** The element whose box the canvas covers (the homepage shelf itself, or /reading's scroller). */
  frame: HTMLElement;
  /** Extra canvas around the frame (px), for shadows and tipped tops. */
  pad: { x: number; top: number; bottom: number };
  items: ShelfItem[];
  onReady: () => void;
  /** Called instead of onReady when WebGL is unavailable or the scene fails to build. */
  onError: (message: string) => void;
};

// ---------------------------------------------------------------------------------------------------------- textures

function noiseCanvas(size: number, contrast: number, seed: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!, image = ctx.createImageData(size, size);
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < size * size; i++) {
    const v = 128 + (rand() - .5) * contrast;
    image.data.set([v, v, v, 255], i * 4);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** Up to `max` lines of `text` no longer than `length`, balanced when it takes two, with an ellipsis if it runs over. */
function wrap(ctx: CanvasRenderingContext2D, text: string, length: number, max: number) {
  const width = (value: string) => ctx.measureText(value).width;
  if (width(text) <= length) return [text];
  const words = text.split(" ");
  if (max >= 2 && words.length > 1) {
    let best: string[] | null = null, bestWidth = Infinity;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(" "), b = words.slice(i).join(" ");
      const widest = Math.max(width(a), width(b));
      if (widest <= length && widest < bestWidth) { best = [a, b]; bestWidth = widest; }
    }
    if (best) return best;
  }
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (width(next) <= length || !line) line = next;
    else { lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  if (lines.length <= max) return lines.map(value => fit(ctx, value, length));
  const kept = lines.slice(0, max);
  kept[max - 1] = fit(ctx, `${kept[max - 1]} ${lines.slice(max).join(" ")}`, length, true);
  return kept;
}

function fit(ctx: CanvasRenderingContext2D, text: string, length: number, cut = false) {
  if (!cut && ctx.measureText(text).width <= length) return text;
  let value = text;
  while (value.length > 1 && ctx.measureText(`${value}…`).width > length) value = value.slice(0, -1);
  return `${value.trimEnd()}…`;
}

type Paint = { color: string; mask: string };
/** A colour for the colour map and its pair for the material map (G: roughness, B: metalness). */
const paint = (color: string, roughness: number, metal = 0): Paint =>
  ({ color, mask: `rgb(0, ${Math.round(roughness * 255)}, ${Math.round(metal * 255)})` });

/**
 * Draws a spine twice (colour, then material) in base px, scaled by `s`. Mirrors drawn-shelf.css: hardbacks green cloth
 * with gilt rules and title and an arXiv call label on papers; the ledger leather with raised bands and a mustard
 * lettering piece; binders grained board with a paper insert and a finger hole; paperbacks cream stock with a clay band.
 */
function drawSpine(item: ShelfItem, s: number, fonts: Fonts, noise: HTMLCanvasElement) {
  const w = item.width, h = item.height;
  const make = () => { const canvas = document.createElement("canvas"); canvas.width = Math.ceil(w * s); canvas.height = Math.ceil(h * s); return canvas; };
  const color = make(), mask = make();
  for (const [canvas, mode] of [[color, "color"], [mask, "mask"]] as const) {
    const ctx = canvas.getContext("2d")!;
    ctx.scale(s, s);
    const pick = (p: Paint) => mode === "color" ? p.color : p.mask;
    const rect = (p: Paint, x: number, y: number, rw: number, rh: number, alpha = 1) => { ctx.globalAlpha = alpha; ctx.fillStyle = pick(p); ctx.fillRect(x, y, rw, rh); ctx.globalAlpha = 1; };
    const grain = (alpha: number) => {
      if (mode !== "color") return;
      ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = "overlay";
      ctx.fillStyle = ctx.createPattern(noise, "repeat")!; ctx.fillRect(0, 0, w, h); ctx.restore();
    };
    /** Vertical print (English spines read top to bottom): lines stacked right to left, centred across `cx`. */
    const vertical = (p: Paint, lines: string[], font: string, lineHeight: number, cx: number, top: number, opts: { alpha?: number; end?: boolean; spacing?: string; extra?: { text: string; font: string; lineHeight: number; gap: number; alpha: number; spacing?: string } } = {}) => {
      ctx.save();
      ctx.translate(cx, top);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = pick(p);
      ctx.textBaseline = "middle";
      ctx.textAlign = opts.end ? "right" : "left";
      const extra = opts.extra;
      const thickness = lines.length * lineHeight + (extra ? extra.gap + extra.lineHeight : 0);
      let y = -thickness / 2 + lineHeight / 2;
      ctx.font = font;
      ctx.letterSpacing = opts.spacing ?? "0px";
      ctx.globalAlpha = opts.alpha ?? 1;
      for (const line of lines) { ctx.fillText(line, 0, y); y += lineHeight; }
      if (extra) {
        ctx.font = extra.font; ctx.letterSpacing = extra.spacing ?? "0px"; ctx.globalAlpha = extra.alpha;
        ctx.fillText(extra.text, 0, y - lineHeight / 2 + extra.gap + extra.lineHeight / 2);
      }
      ctx.restore();
    };
    const linesFor = (font: string, text: string, length: number, max: number, spacing = "0px") => {
      ctx.save(); ctx.font = font; ctx.letterSpacing = spacing; const lines = wrap(ctx, text, length, max); ctx.restore(); return lines;
    };
    const wear = () => {
      if (mode !== "color") return;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#ffffff2a"); g.addColorStop(4 / h, "#ffffff0c"); g.addColorStop(8 / h, "#fff0");
      g.addColorStop(1 - 8 / h, "#fff0"); g.addColorStop(1 - 4 / h, "#ffffff0a"); g.addColorStop(1, "#ffffff22");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    };

    if (item.object === "hardback") {
      const cloth = paint("#244f3e", .92), gilt = paint("#ddc274", .32, 1), giltDim = paint("#c9a955", .38, 1);
      rect(cloth, 0, 0, w, h); grain(.55);
      for (const [y, a] of [[8, .6], [11, .45], [h - 9, .6], [h - 12, .45]] as const) rect(gilt, 0, y, w, 1, a);
      for (const x of [2, w - 3]) rect(paint("#000000", .95), x, 0, 1, h, .24);
      const slim = w < 30, size = slim ? 10 : 11, lh = slim ? 11 : 12.5;
      const titleFont = `${size}px ${fonts.serif}`;
      const lines = linesFor(titleFont, item.title, h - 18 - 54, 2, slim ? ".1px" : ".2px");
      const credit = item.credit ? { text: item.credit.toUpperCase(), font: `500 7.4px ${fonts.sans}`, lineHeight: 9.5, gap: 5, alpha: .82, spacing: ".5px" } : undefined;
      vertical(gilt, lines, titleFont, lh, w / 2, 18, { spacing: slim ? ".1px" : ".2px", extra: credit });
      if (item.call) {
        const lh2 = 8.5, top = h - 13 - (lh2 * 3 + 5);
        rect(paint("#f6f1e4", .8), 7, top, w - 14, lh2 * 3 + 5);
        rect(paint("#000000", .8), 7, top + lh2 * 3 + 5, w - 14, 1, .18);
        ctx.save(); ctx.fillStyle = pick(paint("#272b28", .8)); ctx.font = `7px ${fonts.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ["arXiv", ...item.call].forEach((line, i) => ctx.fillText(line, w / 2, top + 3 + lh2 * (i + .5)));
        ctx.restore();
      }
      if (item.kind) vertical(giltDim, [item.kind.toUpperCase()], `7px ${fonts.mono}`, 8, w / 2, h - 15, { end: true, alpha: .75, spacing: ".4px" });
    } else if (item.object === "ledger") {
      const leather = paint("#5b3a26", .58), label = paint("#d9b45a", .7), ink = paint("#2a2218", .7), gilt = paint("#e2c46e", .35, 1);
      rect(leather, 0, 0, w, h); grain(.75);
      // Raised bands at head and foot: lit above, shaded below.
      for (const y of [9, 19, h - 24, h - 14]) { rect(paint("#ffffff", .5), 0, y, w, 1, .18); rect(paint("#000000", .6), 0, y + 3, w, 2, .35); }
      const top = 32, bottom = h - 58;
      rect(label, 5, top, w - 10, bottom - top);
      if (mode === "color") { const g = ctx.createLinearGradient(5, top, w - 5, bottom); g.addColorStop(0, "#ffffff40"); g.addColorStop(.45, "#fff0"); ctx.fillStyle = g; ctx.fillRect(5, top, w - 10, bottom - top); }
      rect(paint("#000000", .7), 5, top, w - 10, .6, .3); rect(paint("#000000", .7), 5, bottom - .6, w - 10, .6, .25);
      const font = `10px ${fonts.serif}`;
      vertical(ink, linesFor(font, item.title, bottom - top - 14, 3, ".2px"), font, 11, w / 2, top + 7, { spacing: ".2px" });
      if (item.kind) vertical(gilt, [item.kind.toUpperCase()], `7px ${fonts.mono}`, 8, w / 2, h - 28, { end: true, alpha: .75, spacing: ".4px" });
    } else if (item.object === "binder") {
      const board = paint("#c7d2db", .62), paper = paint("#f3f0e7", .85), ink = paint("#2f332f", .85);
      rect(board, 0, 0, w, h); grain(.35);
      const top = 14, bottom = h - 48;
      rect(paper, 7, top, w - 14, bottom - top);
      if (mode === "color") {
        // The clear pocket: rim in shade along its top and left, lit along its bottom, a gloss across the plastic.
        rect(paint("#000000", 1), 7, top, w - 14, 1, .18); rect(paint("#000000", 1), 7, top, 1, bottom - top, .18);
        rect(paint("#ffffff", 1), 7, bottom - 1, w - 14, 1, .7);
        const g = ctx.createLinearGradient(7, top, w - 7, top + (w - 14) * 1.2); g.addColorStop(0, "#ffffff73"); g.addColorStop(.32, "#ffffff1a"); g.addColorStop(.33, "#fff0");
        ctx.fillStyle = g; ctx.fillRect(7, top, w - 14, bottom - top);
      } else rect(paint("#000", .25), 7, top, w - 14, bottom - top, .6);
      const font = `500 8.6px ${fonts.mono}`;
      vertical(ink, linesFor(font, item.title, bottom - top - 14, 2), font, 10, w / 2, top + 7);
      if (item.kind) { ctx.save(); ctx.fillStyle = pick(ink); ctx.globalAlpha = .8; ctx.font = `6.4px ${fonts.mono}`; ctx.letterSpacing = ".4px"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(item.kind.toUpperCase(), w / 2, h - 32 - 3.5); ctx.restore(); }
      // The finger hole: a punched grommet.
      const cx = w / 2, cy = h - 19;
      ctx.beginPath(); ctx.arc(cx, cy, 8.5, 0, Math.PI * 2); ctx.fillStyle = pick(paint("#8b969e", .4, .6)); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fillStyle = pick(paint("#1d201e", .5)); ctx.fill();
    } else {
      const stock = paint("#ede3cf", .9), band = paint("#9e5536", .85), ink = paint("#272b28", .9);
      rect(stock, 0, 0, w, h); grain(.4);
      rect(band, 0, 0, w, 11);
      const font = `italic 10px ${fonts.serif}`;
      vertical(ink, linesFor(font, item.title, h - 20 - 44, 2), font, 11, w / 2, 20);
      if (item.kind) vertical(ink, [item.kind.toUpperCase()], `7px ${fonts.mono}`, 8, w / 2, h - 10, { end: true, alpha: .75, spacing: ".4px" });
    }
    // A gentle roll on rounded spines (the geometry's bow is slight), darker as the cloth turns away at each edge.
    if (mode === "color" && item.object !== "binder") {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "#00000040"); g.addColorStop(.08, "#00000010"); g.addColorStop(.22, "#ffffff1c"); g.addColorStop(.5, "#fff0");
      g.addColorStop(.8, "#00000014"); g.addColorStop(.94, "#00000038"); g.addColorStop(1, "#00000055");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    wear();
  }
  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.CanvasTexture(mask);
  return { map, material };
}

// ---------------------------------------------------------------------------------------------------------- geometry

/** The spine: a strip across the front, bowed forward by `bulge` (0 for a flat binder), with u across and v up. */
function spineGeometry(w: number, h: number, bulge: number) {
  const cols = bulge ? 16 : 1, positions: number[] = [], uvs: number[] = [], index: number[] = [];
  for (let j = 0; j <= 1; j++) for (let i = 0; i <= cols; i++) {
    const u = i / cols, x = (u - .5) * w, z = -bulge * (1 - Math.cos((u - .5) * Math.PI));
    positions.push(x, j * h, z);
    uvs.push(u, j);
  }
  for (let i = 0; i < cols; i++) { const a = i, b = i + 1, c = cols + 1 + i, d = cols + 2 + i; index.push(a, b, d, a, d, c); }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** The flat cap closing the bowed spine at its head (facing up, at y = 0): the cloth between the curve and the boards'
 *  front edge. Drawn in (x, -z), then laid flat. */
function capGeometry(w: number, bulge: number) {
  const shape = new THREE.Shape();
  const steps = 16;
  shape.moveTo(-w / 2, bulge);
  for (let i = 0; i <= steps; i++) { const u = i / steps; shape.lineTo((u - .5) * w, bulge * (1 - Math.cos((u - .5) * Math.PI))); }
  shape.lineTo(w / 2, bulge);
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

function box(w: number, h: number, d: number, x: number, y: number, z: number, uScale = 1, vScale = 1) {
  const geometry = new THREE.BoxGeometry(w, h, d);
  geometry.translate(x, y, z);
  if (uScale !== 1 || vScale !== 1) {
    const uv = geometry.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uScale, uv.getY(i) * vScale);
  }
  return geometry;
}

// Per object: how far the spine bows, board thickness, how far the pages are dropped from the boards (the square).
const BUILD: Record<ShelfObject, { bulge: number; board: number; square: number; cover: string; roughness: number }> = {
  hardback: { bulge: .16, board: 3, square: 3, cover: "#244f3e", roughness: .9 },
  ledger: { bulge: .1, board: 3, square: 3, cover: "#5b3a26", roughness: .6 },
  binder: { bulge: 0, board: 4, square: 4, cover: "#c7d2db", roughness: .62 },
  paperback: { bulge: .04, board: 1, square: 0, cover: "#ede3cf", roughness: .9 },
};

type Book = { li: HTMLElement; face: HTMLElement; item: ShelfItem; group: THREE.Group; pivot: THREE.Group; tip: number };
type Row = { plank: HTMLElement; books: HTMLElement; mesh: THREE.Mesh; end?: { li: HTMLElement; el: HTMLElement; group: THREE.Group } };

// ---------------------------------------------------------------------------------------------------------- mount

export function mountShelfThree({ root, frame, pad, items, onReady, onError }: MountOptions): () => void {
  let disposed = false;
  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(thing: T) => { disposables.push(thing); return thing; };

  const canvas = document.createElement("canvas");
  canvas.className = "drawn-shelf-canvas";
  canvas.setAttribute("aria-hidden", "true");
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch (error) {
    onError(`WebGL unavailable (${error instanceof Error ? error.message.slice(0, 80) : "unknown"})`);
    return () => {};
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  const dpr = Math.min(2, devicePixelRatio || 1);
  renderer.setPixelRatio(dpr);
  root.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = keep(pmrem.fromScene(room, .04).texture);
  scene.environmentIntensity = .3;
  room.dispose?.();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera();
  scene.add(new THREE.AmbientLight(0xfff8ee, .18), new THREE.HemisphereLight(0xfffaf2, 0xeee6d8, .75));
  const key = new THREE.DirectionalLight(0xfff8ee, 2.5);
  key.castShadow = true;
  const large = !!frame.closest(".drawn-shelf-index");
  key.shadow.mapSize.set(large ? 3072 : 2048, large ? 3072 : 2048);
  key.shadow.bias = -.0006;
  key.shadow.normalBias = .4;
  // Soft shadows (variance shadow maps, blurred): a shelf lit by a room light, not a spotlight.
  key.shadow.radius = 14;
  key.shadow.blurSamples = 20;
  scene.add(key, key.target);
  const pointer = new THREE.PointLight(0xfff1dc, 0, 900, 0);
  scene.add(pointer);

  // The wall: catches shadows only (the page or plaster shows through).
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), keep(new THREE.ShadowMaterial({ color: 0x272b28, opacity: .2 })));
  wall.receiveShadow = true;
  scene.add(wall);

  const noise = noiseCanvas(128, 90, 7);
  const bump = keep(new THREE.CanvasTexture(noise));
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  const stripes = document.createElement("canvas");
  stripes.width = 8; stripes.height = 2;
  { const ctx = stripes.getContext("2d")!; for (let x = 0; x < 8; x++) { ctx.fillStyle = x % 2 ? "#ddd4c1" : "#f6f1e4"; ctx.fillRect(x, 0, 1, 2); } }
  const pageMap = keep(new THREE.CanvasTexture(stripes));
  pageMap.wrapS = pageMap.wrapT = THREE.RepeatWrapping;
  pageMap.colorSpace = THREE.SRGBColorSpace;
  pageMap.magFilter = THREE.LinearFilter;
  const pages = keep(new THREE.MeshStandardMaterial({ map: pageMap, roughness: .95 }));
  const headband = keep(new THREE.MeshStandardMaterial({ color: 0xe4d8b9, roughness: .8 }));
  const covers = Object.fromEntries((Object.keys(BUILD) as ShelfObject[]).map(object => [object,
    keep(new THREE.MeshStandardMaterial({ color: BUILD[object].cover, roughness: BUILD[object].roughness, bumpMap: bump, bumpScale: object === "ledger" ? 1.2 : .6 }))])) as Record<ShelfObject, THREE.MeshStandardMaterial>;
  const plankMaterial = keep(new THREE.MeshStandardMaterial({ color: 0xe8e3d8, roughness: .8 }));
  const steel = keep(new THREE.MeshStandardMaterial({ color: 0x5d625f, roughness: .38, metalness: .7 }));

  const style = getComputedStyle(root);
  const fonts: Fonts = {
    serif: style.getPropertyValue("--font-serif").trim() || "Georgia, serif",
    mono: style.getPropertyValue("--font-geist-mono").trim() || "ui-monospace, monospace",
    sans: style.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif",
  };
  const byUrl = new Map(items.map(item => [item.entry.url, item]));
  const books: Book[] = [];
  const rows: Row[] = [];

  function buildBook(li: HTMLElement, item: ShelfItem, scale: number): Book | null {
    const face = li.querySelector<HTMLElement>(".shelf-item");
    if (!face) return null;
    const { width: w, height: h } = item, d = DEPTH[item.object], spec = BUILD[item.object];
    const bulge = w * spec.bulge, t = spec.board, sq = spec.square;
    const { map, material } = drawSpine(item, scale, fonts, noise);
    keep(map); keep(material);
    const spineMat = keep(new THREE.MeshStandardMaterial({ map, roughnessMap: material, metalnessMap: material, roughness: 1, metalness: 1 }));
    const cover = covers[item.object];
    const geometries = [
      [spineGeometry(w, h, bulge), spineMat],
      [box(t, h, d - bulge, -w / 2 + t / 2, h / 2, -bulge - (d - bulge) / 2, (d - bulge) / 96, h / 96), cover],
      [box(t, h, d - bulge, w / 2 - t / 2, h / 2, -bulge - (d - bulge) / 2, (d - bulge) / 96, h / 96), cover],
      [box(w - 2 * t - .4, h - 2 * sq, d - bulge - sq - .5, 0, h / 2, -bulge - .5 - (d - bulge - sq - .5) / 2, (w - 2 * t) / 8, 1), pages],
    ] as [THREE.BufferGeometry, THREE.Material][];
    if (bulge > 0) {
      const head = capGeometry(w, bulge); head.translate(0, h, 0);
      const foot = capGeometry(w, bulge); foot.rotateZ(Math.PI);
      geometries.push([head, cover], [foot, cover]);
    }
    if (item.object === "hardback" || item.object === "ledger") geometries.push([box(w - 2 * t - .6, 2.2, 1.6, 0, h - sq - 1.1, -bulge - 1.3), headband]);
    const pivot = new THREE.Group(), group = new THREE.Group();
    for (const [geometry, mat] of geometries) {
      keep(geometry);
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.castShadow = mesh.receiveShadow = true;
      pivot.add(mesh);
    }
    group.add(pivot);
    scene.add(group);
    return { li, face, item, group, pivot, tip: 0 };
  }

  function buildRows() {
    const zoomGuess = large ? 1.4 : 1;
    const scale = Math.min(3, Math.ceil(dpr * zoomGuess * 1.2));
    for (const plank of root.querySelectorAll<HTMLElement>(".drawn-shelf-plank")) {
      const list = plank.parentElement?.querySelector<HTMLElement>(".drawn-shelf-books");
      if (!list) continue;
      const mesh = new THREE.Mesh(keep(new THREE.BoxGeometry(1, 1, 1)), plankMaterial);
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
      const row: Row = { plank, books: list, mesh };
      for (const li of list.querySelectorAll<HTMLElement>(":scope > li[data-url]")) {
        const item = byUrl.get(li.dataset.url!);
        const book = item && buildBook(li, item, scale);
        if (book) books.push(book);
      }
      const end = list.querySelector<HTMLElement>(".drawn-shelf-bookend");
      if (end) {
        const group = new THREE.Group();
        const upright = new THREE.Mesh(keep(new THREE.BoxGeometry(2.5, 96, 52)), steel);
        upright.position.set(1.25, 48, -26);
        const foot = new THREE.Mesh(keep(new THREE.BoxGeometry(18, 1.6, 52)), steel);
        foot.position.set(9, .8, -26);
        for (const mesh of [upright, foot]) { mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); }
        scene.add(group);
        row.end = { li: end.closest("li")!, el: end, group };
      }
      rows.push(row);
    }
  }

  // ------------------------------------------------------------------------------------------------- layout and draw
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(hover: none)").matches;
  const light = { x: 0, y: 0, toX: 0, toY: 0, on: 0, goal: 0 };
  let width = 0, height = 0, visible = false, raf = 0, last = 0;
  const box3 = { left: 0, top: 0 };

  function layout() {
    const hostRect = root.getBoundingClientRect(), frameRect = frame.getBoundingClientRect();
    const left = frameRect.left - pad.x, top = frameRect.top - pad.top;
    const w = Math.round(frameRect.width + pad.x * 2), h = Math.round(frameRect.height + pad.top + pad.bottom);
    if (w !== width || h !== height) {
      width = w; height = h;
      renderer.setSize(w, h, false);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    canvas.style.transform = `translate(${(left - hostRect.left).toFixed(1)}px, ${(top - hostRect.top).toFixed(1)}px)`;
    box3.left = left; box3.top = top;
    const X = (screenX: number) => screenX - left, Y = (screenY: number) => -(screenY - top);

    // The eye at the middle of the window, EYE_DISTANCE in front of the page; the canvas is the window onto it.
    const ex = X(innerWidth / 2), ey = Y(innerHeight / 2), near = 10, far = EYE_DISTANCE + 2000;
    camera.position.set(ex, ey, EYE_DISTANCE);
    camera.projectionMatrix.makePerspective((0 - ex) * near / EYE_DISTANCE, (w - ex) * near / EYE_DISTANCE, (0 - ey) * near / EYE_DISTANCE, (-h - ey) * near / EYE_DISTANCE, near, far);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();

    // Clip to the visible part of a row that scrolls (the homepage row on narrow screens).
    let deepest = 0;
    for (const row of rows) {
      const clip = row.books.getBoundingClientRect();
      const plankRect = row.plank.getBoundingClientRect();
      const listStyle = getComputedStyle(row.books);
      const overflow = listStyle.overflowX !== "visible";
      let foot = -Infinity, zoom = 1;
      for (const book of books) {
        if (!row.books.contains(book.li)) continue;
        const r = book.face.getBoundingClientRect();
        zoom = r.height / book.item.height;
        foot = Math.max(foot, r.bottom);
        book.group.position.set(X(r.left + r.width / 2), Y(r.bottom), 0);
        book.group.scale.setScalar(zoom);
        book.group.visible = !overflow || (r.right > clip.left && r.left < clip.right);
        deepest = Math.max(deepest, DEPTH[book.item.object] * zoom);
      }
      if (row.end) {
        const r = row.end.el.getBoundingClientRect();
        row.end.group.position.set(X(r.left), Y(r.bottom), 0);
        row.end.group.scale.setScalar(zoom);
        row.end.group.visible = !overflow || (r.right > clip.left && r.left < clip.right);
        foot = Math.max(foot, r.bottom);
      }
      if (foot === -Infinity) foot = plankRect.top;
      const set = PLANK_SET * zoom, thick = PLANK_THICK * zoom, depth = set + 66 * zoom + WALL_GAP * zoom;
      // /reading's planks run off both edges of the window, so their ends never show.
      const run = large ? 400 : 0;
      const x0 = overflow ? Math.max(plankRect.left, clip.left) : plankRect.left - run, x1 = overflow ? Math.min(plankRect.right, clip.right) : plankRect.right + run;
      row.mesh.scale.set(Math.max(1, x1 - x0), thick, depth);
      row.mesh.position.set(X((x0 + x1) / 2), Y(foot) - thick / 2, set - depth / 2);
    }
    const wallZ = -(deepest || 66) - WALL_GAP;
    wall.scale.set(w * 1.5, h * 1.5, 1);
    wall.position.set(w / 2, -h / 2, wallZ);

    // Key light: from the front left at rest; towards the pointer while it is over the shelf.
    const cx = w / 2, cy = -h / 2;
    const rest = new THREE.Vector3(-.38, .52, 1).normalize();
    const toward = new THREE.Vector3(X(light.x) - cx, Y(light.y) - cy + 260, 700).normalize();
    const dir = rest.lerp(toward, light.on * .85).normalize();
    key.target.position.set(cx, cy, wallZ / 2);
    key.position.copy(key.target.position).addScaledVector(dir, 2000);
    const span = Math.max(w, h) * .62;
    Object.assign(key.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 100, far: 4000 });
    key.shadow.camera.updateProjectionMatrix();
    pointer.position.set(X(light.x), Y(light.y), 240);
    pointer.intensity = light.on * .9;
  }

  function tick(time: number) {
    raf = 0;
    if (disposed) return;
    const dt = Math.min(64, Math.max(0, time - (last || time)));
    last = time;
    let moving = false;
    const follow = 1 - Math.exp(-dt / LIGHT_LAG_MS), fade = 1 - Math.exp(-dt / LIGHT_FADE_MS), tipStep = reduced ? 1 : 1 - Math.exp(-dt / TIP_MS);
    light.x += (light.toX - light.x) * follow;
    light.y += (light.toY - light.y) * follow;
    light.on += (light.goal - light.on) * fade;
    if (Math.abs(light.goal - light.on) < .002) light.on = light.goal;
    if (Math.abs(light.toX - light.x) > .5 || Math.abs(light.toY - light.y) > .5 || light.on !== light.goal) moving = true;
    for (const book of books) {
      const goal = !reduced && (book.li.matches(":hover") || book.li.classList.contains("is-lifted") || book.li.matches(":focus-within")) ? 1 : 0;
      book.tip += (goal - book.tip) * tipStep;
      if (Math.abs(goal - book.tip) < .002) book.tip = goal; else moving = true;
      book.pivot.rotation.x = book.tip * TIP;
      book.pivot.position.z = book.tip * 4;
    }
    layout();
    renderer.render(scene, camera);
    if (moving) kick();
  }
  const kick = () => { if (!raf && visible && !disposed) { if (!last) last = performance.now(); raf = requestAnimationFrame(tick); } };

  const onMove = (event: PointerEvent) => {
    if (touch || reduced || event.pointerType !== "mouse") { kick(); return; }
    light.toX = event.clientX; light.toY = event.clientY;
    if (light.on === 0) { light.x = light.toX; light.y = light.toY; }
    light.goal = 1;
    kick();
  };
  const onLeave = () => { light.goal = 0; kick(); };
  const onAny = () => kick();
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) { last = 0; kick(); } }, { rootMargin: "200px" });
  const mutations = new MutationObserver(onAny);
  const resize = new ResizeObserver(onAny);

  let started = false;
  (document.fonts?.ready ?? Promise.resolve()).then(() => {
    if (disposed) return;
    try { buildRows(); } catch (error) { onError(`Scene failed: ${error instanceof Error ? error.message.slice(0, 120) : String(error)}`); return; }
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerover", onAny);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onAny);
    root.addEventListener("focusout", onAny);
    document.addEventListener("scroll", onAny, { capture: true, passive: true });
    addEventListener("resize", onAny);
    mutations.observe(root, { subtree: true, attributes: true, attributeFilter: ["class"] });
    resize.observe(frame);
    observer.observe(frame);
    started = true;
    // First frame at once, so the DOM drawing can be hidden in the same paint.
    visible = true;
    try { layout(); renderer.render(scene, camera); } catch (error) { onError(`Render failed: ${error instanceof Error ? error.message.slice(0, 120) : String(error)}`); return; }
    onReady();
  }).catch(error => onError(`Failed: ${error instanceof Error ? error.message.slice(0, 120) : String(error)}`));

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    if (started) {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerover", onAny);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onAny);
      root.removeEventListener("focusout", onAny);
      document.removeEventListener("scroll", onAny, { capture: true });
      removeEventListener("resize", onAny);
    }
    observer.disconnect(); mutations.disconnect(); resize.disconnect();
    disposables.forEach(thing => thing.dispose());
    renderer.dispose();
    canvas.remove();
  };
}

