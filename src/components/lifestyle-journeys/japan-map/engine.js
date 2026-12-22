/*
 * The map of the Japan chapter (japan-map-scene.tsx): two trips on one canvas, redrawn only when the view changes, the
 * journey running over the chapter's scroll. Ported from the standalone study in output/japan-cartographic (src/map.js),
 * where the data is built (src/export-site.cjs writes public/lifestyle/japan/). Plain JavaScript, as in the study.
 *
 * mountJapanMap(root, data) draws into the chapter's elements (ids prefixed jm-) and returns { dialog(open), destroy() }.
 */
export function mountJapanMap(root, data) {
const TRIPS = data.trips;
const chapter = root.closest('[data-scene]');
const $ = (s) => root.querySelector(s);

/* ---------- Sea names and orientation towns (the study's src/shared.js) ---------- */
// Shared by every trip: sea names and the towns named for orientation (hidden where a trip stops there).
const waterLabels=[
 [129.14,31.01,'East China Sea','東シナ海',-9],
 [132.05,31.36,'Hyūga Sea','日向灘',-12],
 [129.73,33.69,'Genkai Sea','玄界灘',-10],
 [133.20,34.12,'Seto Inland Sea','瀬戸内海',-3],
 [135.07,34.18,'Kii Channel','紀伊水道',-66],
 [137.30,34.35,'Enshū Sea','遠州灘',0],
 [139.18,34.99,'Sagami Bay','相模湾',-10],
 [137.39,38.08,'Sea of Japan','日本海',-15],
 [144.75,37.19,'Pacific Ocean','太平洋',-12],
 [141.82,41.7,'Pacific Ocean','太平洋',-12],
 [139.92,43.79,'Sea of Japan','日本海',-15],
 [145.10,45.03,'Sea of Okhotsk','オホーツク海',0]
];
const ports=[
 [131.42,31.91,'Miyazaki'],[131.61,33.24,'Ōita'],[130.30,33.27,'Saga'],
 [132.76,33.84,'Matsuyama'],[133.53,33.56,'Kōchi'],[133.05,35.46,'Matsue'],
 [136.52,34.73,'Tsu'],[136.66,36.56,'Kanazawa'],[138.19,36.65,'Nagano'],
 [138.38,34.97,'Shizuoka'],[141.15,39.70,'Morioka'],
 [140.74,41.77,'Hakodate'],[143.20,42.92,'Obihiro'],[141.67,45.42,'Wakkanai']
];

/*
 * 34 days in Japan, cartographic study. One canvas, redrawn only when the view changes.
 * Print units: 400 per degree east and 500 per degree south from 128°E, 46.5°N (as in the first atlas, so its
 * stops and camera keyframes carry over unchanged; trip.js is copied from it).
 *
 * Drawing order, back to front: sea and graticule → a faint water lining along the coast → the coast line (the land's
 * outline stroked, then the land filled over its inner half, so only the outer half shows and inner borders vanish)
 * → altitude tints (two flat bands, clipped to the land) → prefecture borders (shared edges only, dashed) → lakes →
 * rail lines (clipped to the land) → the journey ahead (faint) → the journey so far → stops → the traveller → labels.
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const PX = (lon) => (lon - 128) * 400, PY = (lat) => (46.5 - lat) * 500;

const C = { urban: '#d6cfc0', deep: '#93b4be', lowland: '#e3e7d0', coast: '#5f777b', lake: '#c3d8dc', paper: '#f7f5ef', sea: '#dce5e3', lining: '#cbd8d5', ink: '#272b28', muted: '#6b6f69', faint: '#9a9d97', rail: '#a3a49c', route: '#c2412d', water: '#6d8985' };
// The route's colour by how it was travelled (trial palette, 20 December 2026).
const KIND = { shinkansen: '#c2412d', rail: '#244f3e', road: '#b07a1f', ferry: '#2b65a8', flight: '#7a4a6e', unknown: '#8c8d86' };
const KINDS = Object.keys(KIND);
const KIND_NAME = { shinkansen: 'Shinkansen', rail: 'Train', road: 'Bus', ferry: 'Ferry', flight: 'Flight', unknown: 'Unknown' };
// The site's own sans-serif (Geist, through next/font), as the page around the canvas sets it.
const SANS = getComputedStyle(root).fontFamily || 'sans-serif';
const JP = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';

const canvas = $('#jm-map'), ctx = canvas.getContext('2d', { alpha: false });
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Geometry, built once ---------- */
const polyPath = (rings) => { const p = new Path2D(); for (const pts of rings) { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); } return p; };
const linePath = (lines) => { const p = new Path2D(); for (const pts of lines) { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); } return p; };
const land = polyPath(data.provinces.map((f) => f[5]));
const lakes = polyPath(data.lakes.map((f) => f[5]));
const borders = linePath(data.borders);
// The rail network (MLIT N02, 2023): Shinkansen, other JR lines, and private and municipal lines.
const netShinkansen = linePath(data.network.shinkansen), netJR = linePath(data.network.jr), netOther = linePath(data.network.other);
// Cities and infrastructure (Natural Earth 1:10m, src/places.py): expressways and main roads, cities
// with their populations and Japanese names, and airports.
const highways = linePath(data.infra.roads.highway), roads = linePath(data.infra.roads.road);
// A city is left unnamed where the trip stops there (Natural Earth spells Ōsaka, Kōbe, Kitakyūshū with macrons).
const plain = (n) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/-/g, '').toLowerCase();
const cities = data.infra.places.map(([x, y, name, kanji, pop]) => ({ x, y, name, kanji: kanji.replace(/[市都]$/, ''), pop, key: plain(name) }));
// Shaded relief in natural colours and the sea by depth (src/relief.cjs), each over the whole print.
const image = (src) => { const i = new Image(); i.onload = () => { needsDraw = true; paint(); }; i.src = src; return i; };
const reliefLand = image(data.reliefLand), reliefSea = image(data.reliefSea);
const ready = (i) => i.complete && i.naturalWidth > 0;

/* ---------- The trips: every trip uses the same scroll (0 to 100) and arrives at its last stop by ARRIVE ---------- */
const ARRIVE = 92, WHOLE = 93;
let trip, S, L, routeLine, keys, camLon, camLat, camSpan;
// Every trip's whole route, one path per kind, built once.
const DIM = .26, routes = {};
function fullRoute(id) {
  if (routes[id]) return routes[id];
  const p = Object.fromEntries(KINDS.map((kd) => [kd, new Path2D()]));
  for (const leg of data.legs[id]) for (const [kind, pts] of leg.pieces) { p[kind].moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) p[kind].lineTo(q[0], q[1]); }
  return (routes[id] = p);
}
// Switching trips: the view and the routes' prominence ease over SWAP_MS from the trip just left (e from 0 to 1).
const SWAP_MS = 900, swap = { e: 1, from: '', start: 0, cx: 0, cy: 0, k: 1 };
function loadTrip(id) {
  trip = TRIPS[id] || TRIPS['2024'];
  S = trip.stops.map(([t, lon, lat, name, kanji, side, prom]) => ({ t, x: PX(lon), y: PY(lat), name, kanji, side, prom }));
  // Each leg (stop i to stop i + 1) as the lines actually travelled (routes.py), flattened to segments with their
  // kind and the distance along the leg at each point.
  L = data.legs[trip.meta.id].map((leg) => {
    const segs = []; let total = 0;
    for (const [kind, pts] of leg.pieces) for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > 0) { segs.push({ kind, a, b, at: total, len }); total += len; }
    }
    return { segs, total };
  });
  routeLine = new Path2D(); for (const l of L) for (const g of l.segs) { routeLine.moveTo(g.a[0], g.a[1]); routeLine.lineTo(g.b[0], g.b[1]); }
  keys = (trip.shots || autoShots()).filter(([t]) => t <= ARRIVE);
  camLon = hermite((k) => k[1]); camLat = hermite((k) => k[2]); camSpan = hermite((k) => Math.log(k[3]));
}
// The zoom for a trip without hand-set keyframes (the view itself follows the traveller): as the traveller sets out on
// a leg the zoom fits the whole leg, holds it for most of the way, then changes to fit the next one on arrival.
function autoShots() {
  const frame = (i) => {
    let x0 = S[i].x, x1 = x0, y0 = S[i].y, y1 = y0;
    if (L[i]) for (const g of L[i].segs) for (const q of [g.a, g.b]) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    // Span in degrees of latitude; a 16:10 view shows about twice that in longitude.
    const span = Math.max(1.3, (y1 - y0) / 500 * 1.6, (x1 - x0) / 400 / 2 * 1.5);
    return [128 + (x0 + x1) / 2 / 400, 46.5 - (y0 + y1) / 2 / 500, span];
  };
  const out = [];
  for (let i = 0; i < S.length; i++) {
    const f = frame(i), t = S[i].t;
    out.push([t, ...f]);
    if (i < S.length - 1) out.push([t + (S[i + 1].t - t) * .6, ...f]);
  }
  const end = out[out.length - 1]; out.push([ARRIVE, end[1], end[2], end[3]]);
  return out;
}
// What the traveller is riding a fraction f along leg i, and how far into the change of mode: within `w` print
// units of a change the colour blends from one kind to the next (t from 0 to 1 across the change).
function modeAt(i, f, w) {
  const l = L[Math.min(i, L.length - 1)], d = (i >= L.length ? 1 : f) * l.total; let n = l.segs.length - 1;
  for (let j = 0; j < l.segs.length; j++) if (d <= l.segs[j].at + l.segs[j].len) { n = j; break; }
  const g = l.segs[n], heading = Math.atan2(g.b[1] - g.a[1], g.b[0] - g.a[0]);
  let from = g.kind, to = g.kind, t = 0;
  for (let j = n + 1; j < l.segs.length && l.segs[j].at - d < w; j++) if (l.segs[j].kind !== g.kind) { to = l.segs[j].kind; t = .5 - (l.segs[j].at - d) / w / 2; break; }
  if (to === from) for (let j = n - 1; j >= 0 && d - (l.segs[j].at + l.segs[j].len) < w; j--) if (l.segs[j].kind !== g.kind) { from = l.segs[j].kind; t = .5 + (d - l.segs[j].at - l.segs[j].len) / w / 2; break; }
  return { from, to, t: smooth(t), heading };
}
function along(i, f) { // the point a fraction f along leg i
  const l = L[i], d = f * l.total; let g = l.segs[l.segs.length - 1];
  for (const s of l.segs) if (d <= s.at + s.len) { g = s; break; }
  const t = clamp((d - g.at) / g.len); return { x: mix(g.a[0], g.b[0], t), y: mix(g.a[1], g.b[1], t) };
}
// Paths for legs [from, to), the last cut at fraction `cut` when given; one path per kind.
function trace(from, to, cut) {
  const p = Object.fromEntries(KINDS.map((k) => [k, new Path2D()]));
  for (let i = from; i < to; i++) {
    const l = L[i], end = i === to - 1 && cut != null ? cut * l.total : l.total;
    for (const g of l.segs) {
      if (g.at >= end) break;
      const t = Math.min(1, (end - g.at) / g.len);
      p[g.kind].moveTo(g.a[0], g.a[1]); p[g.kind].lineTo(mix(g.a[0], g.b[0], t), mix(g.a[1], g.b[1], t));
    }
  }
  return p;
}
function traceFrom(i, start) { // the rest of leg i from fraction `start`, then every later leg
  const p = trace(i + 1, L.length);
  const l = L[i], from = start * l.total;
  for (const g of l.segs) {
    if (g.at + g.len <= from) continue;
    const t = Math.max(0, (from - g.at) / g.len);
    p[g.kind].moveTo(mix(g.a[0], g.b[0], t), mix(g.a[1], g.b[1], t)); p[g.kind].lineTo(g.b[0], g.b[1]);
  }
  return p;
}

/* ---------- The traveller and the camera ---------- */
// Along each leg the traveller eases out of one stop and into the next, like a train between stations.
function travel(p) {
  if (p <= S[0].t) return { i: 0, f: 0, x: S[0].x, y: S[0].y };
  for (let i = 0; i < S.length - 1; i++) {
    const a = S[i], b = S[i + 1];
    if (p < b.t) { const t = (p - a.t) / (b.t - a.t), e = mix(t, smooth(t), .75), at = along(i, e); return { i, f: e, x: at.x, y: at.y }; }
  }
  const z = S[S.length - 1]; return { i: S.length - 1, f: 0, x: z.x, y: z.y };
}
// Monotone cubic interpolation through the camera keyframes (no overshoot between them): centre and log of the span.
function hermite(ch) {
  const xs = keys.map((k) => k[0]), ys = keys.map(ch), n = xs.length, d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
  return (x) => {
    x = clamp(x, xs[0], xs[n - 1]); let i = 0; while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

let W = 0, H = 0, ratio = 1, compact = false, cx = 0, cy = 0, k = 1, progress = 0, current = 0, target = 0, length = 1, needsDraw = true;
function camera(me) {
  const V = W;
  const final = smooth((progress - ARRIVE) / 7);
  const p = Math.min(progress, ARRIVE);
  let x = PX(camLon(p)), y = PY(camLat(p));
  // Phones are narrow, so the view keeps closer to the traveller.
  if (compact) { x = mix(x, me.x, .7); y = mix(y, me.y, .45); }
  const lonSpan = compact ? 1.75 : 2.45;
  const near = Math.min(H / (Math.exp(camSpan(p)) * 500), V / (lonSpan * 400));
  // A trip without hand-set keyframes keeps the traveller at the centre (a little below the middle, clear of the
  // title); its keyframes set only the zoom.
  if (!trip.shots) { x = me.x; y = me.y - H * .03 / near; }
  // Keep the traveller well inside the view, clear of the title above and the rule below: wherever the keyframes
  // would let it drift past the edge of this box, the view slides to follow it.
  const [l0, t0, r0, b0] = compact ? [.16, .34, .84, .72] : [.22, .32, .78, .74];
  const px_ = V / 2 + (me.x - x) * near, py_ = H / 2 + (me.y - y) * near;
  if (px_ < V * l0) x -= (V * l0 - px_) / near; else if (px_ > V * r0) x += (px_ - V * r0) / near;
  if (py_ < H * t0) y -= (H * t0 - py_) / near; else if (py_ > H * b0) y += (py_ - H * b0) / near;
  // The whole journey: the trip's bounds (lon west, east, lat south, north), below the title.
  const [w0, e0, s0, n0] = trip.meta.whole, fx = PX((w0 + e0) / 2), fy = PY((s0 + n0) / 2);
  const fit = Math.min((V * (compact ? .9 : .78)) / (PX(e0) - PX(w0)), (H * (compact ? .7 : .82)) / (PY(s0) - PY(n0)));
  cx = mix(x, fx, final); cy = mix(y, fy + (compact ? -20 / fit : 0), final);
  k = Math.exp(mix(Math.log(near), Math.log(fit), final));
  // Just after choosing another trip, glide from where the view was to the new trip's view.
  if (swap.e < 1) { cx = mix(swap.cx, cx, swap.e); cy = mix(swap.cy, cy, swap.e); k = Math.exp(mix(Math.log(swap.k), Math.log(k), swap.e)); }
}

/* ---------- Drawing ---------- */
const sx = (x) => W / 2 + (x - cx) * k, sy = (y) => H / 2 + (y - cy) * k;
function world() { ctx.setTransform(k * ratio, 0, 0, k * ratio, (W / 2 - cx * k) * ratio, (H / 2 - cy * k) * ratio); }
function screen() { ctx.setTransform(ratio, 0, 0, ratio, 0, 0); }
const px = (n) => n / k; // a width in screen pixels, in print units

function base() {
  // The sea: deep water beyond the print, then the depth tints (paler over the shelf).
  screen(); ctx.fillStyle = C.deep; ctx.fillRect(0, 0, W, H);
  world();
  // Over 120–156°E and 24–51°N (SEA_BOX in relief.cjs).
  if (ready(reliefSea)) ctx.drawImage(reliefSea, PX(120), PY(51), PX(156) - PX(120), PY(24) - PY(51));
  // Graticule: every degree, or every two when far out; faint, on the sea only (the land covers it).
  screen();
  const step = k > .25 ? 1 : 2;
  ctx.beginPath();
  for (let lon = 126; lon <= 150; lon += step) { const x = sx(PX(lon)); ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let lat = 26; lat <= 48; lat += step) { const y = sy(PY(lat)); ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.strokeStyle = '#ffffff40'; ctx.lineWidth = 1; ctx.stroke();
  world();
  ctx.lineJoin = ctx.lineCap = 'round';
  // The land: the shaded relief clipped to the coast (plain lowland colour until the image has loaded).
  ctx.save(); ctx.clip(land);
  ctx.fillStyle = C.lowland; ctx.fill(land);
  if (ready(reliefLand)) ctx.drawImage(reliefLand, 0, 0, 8000, 8800);
  // (Built-up areas are part of the relief image: a soft warm grey, src/relief.cjs.)
  // Roads, close in only: main roads thin and pale, expressways cased (a grey edge under a pale line).
  if (k > .42) {
    const a = smooth((k - .42) / .2); ctx.globalAlpha = a;
    ctx.strokeStyle = '#9c937f80'; ctx.lineWidth = px(1.7); ctx.stroke(roads);
    ctx.strokeStyle = '#fbf8ef'; ctx.lineWidth = px(.9); ctx.stroke(roads);
    ctx.strokeStyle = '#857b67b3'; ctx.lineWidth = px(2.8); ctx.stroke(highways);
    ctx.strokeStyle = '#f7ecd2'; ctx.lineWidth = px(1.7); ctx.stroke(highways);
    ctx.globalAlpha = 1;
  }
  // Prefecture borders: fine, dashed, only where two prefectures meet.
  ctx.setLineDash([px(3), px(2.5)]); ctx.strokeStyle = '#3d3a3048'; ctx.lineWidth = px(.7); ctx.stroke(borders); ctx.setLineDash([]);
  ctx.restore();
  // The coast: one soft blue-grey line.
  ctx.strokeStyle = C.coast; ctx.lineWidth = px(.9); ctx.stroke(land);
  ctx.fillStyle = C.lake; ctx.fill(lakes); ctx.strokeStyle = C.coast; ctx.lineWidth = px(.6); ctx.stroke(lakes);
  // Rail lines: private lines faintest and only close in, JR lines, then the Shinkansen a little stronger.
  if (k > .5) { ctx.strokeStyle = '#b4b5ad'; ctx.lineWidth = px(.6); ctx.stroke(netOther); }
  ctx.strokeStyle = C.rail; ctx.lineWidth = px(k > .5 ? .8 : .55); ctx.stroke(netJR);
  ctx.strokeStyle = '#7f817a'; ctx.lineWidth = px(k > .5 ? 1.3 : .8); ctx.stroke(netShinkansen);
}

// How each kind is drawn, each in its own colour (unless one colour is given, as for the paper halo): trains and
// buses solid, the Shinkansen a little heavier; a ferry in short dashes; a flight in fine dots; an unknown leg in
// long, sparse dashes.
const DASH = { shinkansen: null, rail: null, road: null, ferry: [2, 3.5], flight: [.6, 3.2], unknown: [7, 6] };
let fade = 1; // the chosen trip's prominence, rising from DIM to 1 just after it is chosen
function strokeKinds(p, width, colour, alpha = 1) {
  ctx.globalAlpha = alpha * fade;
  for (const kind of KINDS) {
    const w = kind === 'shinkansen' ? width * 1.2 : width;
    ctx.strokeStyle = colour || KIND[kind]; ctx.lineWidth = px(w);
    ctx.setLineDash(DASH[kind] ? DASH[kind].map((d) => px(d * w / 2.4 + d * .3)) : []);
    ctx.stroke(p[kind]);
  }
  ctx.setLineDash([]); ctx.globalAlpha = 1;
}
// Blend two #rrggbb colours.
const blend = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
// The traveller's pictograms, in paper on its coloured disc, drawn about the origin within a 12px square.
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
const ICON = {
  train(c) { // a train's front: body, windscreen, two lamps
    rr(-4.2, -5.2, 8.4, 9.4, 2.6); ctx.fillStyle = C.paper; ctx.fill();
    rr(-3, -3.6, 6, 3.2, 1); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.arc(-2.1, 2, .85, 0, 7); ctx.arc(2.1, 2, .85, 0, 7); ctx.fill();
    ctx.strokeStyle = C.paper; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-2.6, 4.3); ctx.lineTo(-3.8, 6); ctx.moveTo(2.6, 4.3); ctx.lineTo(3.8, 6); ctx.stroke();
  },
  bus(c) { // a bus's front: taller box, wide windscreen, wheels below
    rr(-4.6, -5.4, 9.2, 9.6, 1.6); ctx.fillStyle = C.paper; ctx.fill();
    rr(-3.5, -3.8, 7, 4, .6); ctx.fillStyle = c; ctx.fill();
    ctx.fillRect(-3.4, 1.7, 1.6, 1); ctx.fillRect(1.8, 1.7, 1.6, 1);
    ctx.fillStyle = C.paper; ctx.fillRect(-4, 4, 2, 1.8); ctx.fillRect(2, 4, 2, 1.8);
  },
  boat(c) { // a ferry: hull and cabin
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-5.6, .6); ctx.lineTo(5.6, .6); ctx.lineTo(3.8, 4.4); ctx.lineTo(-3.8, 4.4); ctx.closePath(); ctx.fill();
    rr(-3, -3, 5.4, 3, .6); ctx.fill(); ctx.fillRect(-1.4, -5.4, 1.6, 2.6);
    ctx.fillStyle = c; ctx.fillRect(-2, -2.1, 1.1, 1.1); ctx.fillRect(-.2, -2.1, 1.1, 1.1); ctx.fillRect(1.6, -2.1, .6, 1.1);
  },
  plane() { // a plane seen from above, nose along +x (turned to its heading by the caller)
    ctx.fillStyle = C.paper; ctx.beginPath();
    ctx.moveTo(5.8, 0); ctx.quadraticCurveTo(5.4, -.9, 4, -.9); ctx.lineTo(1, -.9); ctx.lineTo(-1.6, -5.4); ctx.lineTo(-2.8, -5.4); ctx.lineTo(-1.2, -.9);
    ctx.lineTo(-3.8, -.9); ctx.lineTo(-4.8, -2.6); ctx.lineTo(-5.7, -2.6); ctx.lineTo(-5, 0);
    ctx.lineTo(-5.7, 2.6); ctx.lineTo(-4.8, 2.6); ctx.lineTo(-3.8, .9); ctx.lineTo(-1.2, .9); ctx.lineTo(-2.8, 5.4); ctx.lineTo(-1.6, 5.4); ctx.lineTo(1, .9);
    ctx.lineTo(4, .9); ctx.quadraticCurveTo(5.4, .9, 5.8, 0); ctx.fill();
  },
  dot() { ctx.beginPath(); ctx.arc(0, 0, 2, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); },
};
const ICON_OF = { shinkansen: 'train', rail: 'train', road: 'bus', ferry: 'boat', flight: 'plane', unknown: 'dot' };
function traveller(x, y, mode) {
  const c = blend(KIND[mode.from], KIND[mode.to], mode.t);
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fillStyle = C.paper; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, 9.4, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
  // The pictogram cross-fades with the colour when the two kinds draw different icons.
  const a = ICON_OF[mode.from], b = ICON_OF[mode.to];
  for (const [icon, alpha] of a === b ? [[a, 1]] : [[a, 1 - mode.t], [b, mode.t]]) {
    if (alpha <= .01) continue;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
    if (icon === 'plane') ctx.rotate(mode.heading);
    ICON[icon](c); ctx.restore();
  }
}
function route(me) {
  world(); ctx.lineJoin = ctx.lineCap = 'round';
  // The other trips, whole and dim, under the chosen one (the one just left fades down to DIM).
  for (const id of Object.keys(TRIPS)) {
    if (id === trip.meta.id) continue;
    fade = id === swap.from ? mix(1, DIM, swap.e) : DIM;
    strokeKinds(fullRoute(id), 1.8, null);
  }
  fade = mix(DIM, 1, swap.e);
  // Ahead: the rest of the journey, faint, so the next turn can be seen coming.
  // (After the last stop the traveller is at the end of the last leg.)
  const li = Math.min(me.i, L.length - 1), lf = me.i >= L.length ? 1 : me.f;
  strokeKinds(traceFrom(li, lf), 1.3, null, .3);
  // So far: a paper halo, then the line.
  const done = trace(0, li + 1, lf);
  strokeKinds(done, 5.5, C.paper); strokeKinds(done, 2.4, null);
  fade = 1;
  screen();
  for (const [i, s] of S.entries()) {
    const x = sx(s.x), y = sy(s.y); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
    const seen = i <= me.i, r = (s.prom === 2 ? 3.6 : 2.8) * (k < .3 ? .8 : 1);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = seen ? C.ink : '#272b2870'; ctx.stroke();
  }
  // The traveller.
  traveller(sx(me.x), sy(me.y), modeAt(li, lf, px(18)));
}

/* ---------- Labels: placed in screen space, most important first, never overlapping ---------- */
let boxes = [];
const free = (b) => b[0] > M + 4 && b[1] > M + 4 && b[2] < W - M - 4 && b[3] < H - M - 4 && !boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
const OFF = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0], NE: [.8, -.8], NW: [-.8, -.8], SE: [.8, .8], SW: [-.8, .8] };
function place(x, y, side, name, kanji, size, weight, colour, gap = 7) {
  ctx.font = `${weight} ${size}px ${SANS}`; const w1 = ctx.measureText(name).width;
  ctx.font = `400 ${size - 2}px ${JP}`; const w2 = kanji ? ctx.measureText(kanji).width + 5 : 0;
  const w = w1 + w2, h = size + 2;
  const sides = [side, ...['E', 'W', 'N', 'S', 'NE', 'SE', 'NW', 'SW'].filter((s) => s !== side)];
  for (const sd of sides) {
    const [ox, oy] = OFF[sd];
    const lx = ox > 0 ? x + gap : ox < 0 ? x - gap - w : x - w / 2;
    const ly = oy > 0 ? y + gap + h / 2 : oy < 0 ? y - gap - h / 2 : y;
    const b = [lx - 3, ly - h / 2 - 2, lx + w + 3, ly + h / 2 + 2];
    if (!free(b)) continue;
    boxes.push(b);
    ctx.textBaseline = 'middle';
    // A paper halo keeps each name legible over rail lines and borders.
    ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = '#f7f5efe6';
    ctx.font = `${weight} ${size}px ${SANS}`; ctx.strokeText(name, lx, ly); ctx.fillStyle = colour; ctx.fillText(name, lx, ly);
    if (kanji) { ctx.font = `400 ${size - 2}px ${JP}`; ctx.strokeText(kanji, lx + w1 + 5, ly + .5); ctx.fillStyle = C.muted; ctx.fillText(kanji, lx + w1 + 5, ly + .5); }
    return true;
  }
  return false;
}
function labels(me) {
  screen();
  const o = canvas.getBoundingClientRect();
  const ui = [...root.querySelectorAll('#jm-label, #jm-travel, #jm-scale, #jm-trips, #jm-inset')].map((e) => { const r = e.getBoundingClientRect(); return [r.left - o.left - 8, r.top - o.top - 8, r.right - o.left + 8, r.bottom - o.top + 8]; });
  boxes = ui.filter((b) => b[2] > b[0]);
  // Reserve every stop's dot so no name sits on one.
  for (const s of S) { const x = sx(s.x), y = sy(s.y); boxes.push([x - 4, y - 4, x + 4, y + 4]); }
  const far = k < .3;
  const order = S.map((s, i) => ({ s, i, score: (i === me.i || i === me.i + (me.f > .5 ? 1 : 0) ? 100 : 0) + s.prom * 10 + (i <= me.i ? 3 : 0) - Math.abs(s.t - progress) * .05 }))
    .sort((a, b) => b.score - a.score);
  for (const { s, i } of order) {
    const at = i === me.i + (me.f > .5 ? 1 : 0);
    const show = at || s.prom === 2 || (s.prom === 1 && k > .42) || (s.prom === 0 && (k > 1.05 || Math.abs(s.t - progress) < 2.2));
    if (!show || (far && s.prom < 2 && !at)) continue;
    const seen = i <= me.i;
    place(sx(s.x), sy(s.y), s.side, s.name, far ? '' : s.kanji, at ? 14 : s.prom === 2 ? 13 : 12, at ? 650 : s.prom === 2 ? 600 : 500, seen || at ? C.ink : C.muted);
  }
  // Cities, largest first, smaller and grey: only the biggest far out, more closer in; a dot sized by population.
  const stopKeys = new Set(S.map((s) => plain(s.name)));
  const least = k < .3 ? 2e6 : k < .5 ? 4e5 : k < .8 ? 1.5e5 : 0;
  for (const c of cities) {
    if (c.pop < least || stopKeys.has(c.key)) continue;
    const x = sx(c.x), y = sy(c.y); if (x < 0 || y < 0 || x > W || y > H) continue;
    const big = c.pop > 1e6, r = big ? 2.6 : 2;
    if (place(x, y, 'E', c.name, k > .5 ? c.kanji : '', big ? 12 : 11, big ? 500 : 400, big ? C.muted : C.faint, 5)) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = C.paper; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = big ? C.muted : C.faint; ctx.stroke();
    }
  }
  // Towns named for orientation (shared.js), where Natural Earth has no city, close in only.
  if (k > .55) for (const [lon, lat, name] of ports) {
    if (stopKeys.has(plain(name)) || cities.some((c) => c.key === plain(name))) continue;
    const x = sx(PX(lon)), y = sy(PY(lat)); if (x < 0 || y < 0 || x > W || y > H) continue;
    if (place(x, y, 'E', name, '', 11, 400, C.faint, 5)) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fillStyle = C.faint; ctx.fill(); }
  }
  // Airports: a small plane on a grey disc, named close in.
  if (k > .4) for (const [ax, ay, name] of data.infra.airports) {
    const x = sx(ax), y = sy(ay); if (x < 0 || y < 0 || x > W || y > H) continue;
    const b = [x - 7, y - 7, x + 7, y + 7]; if (!free(b)) continue;
    boxes.push(b);
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fillStyle = C.muted; ctx.fill();
    ctx.rotate(-Math.PI / 4); ctx.scale(.75, .75); ICON.plane(); ctx.restore();
    if (k > .7) place(x, y, 'E', name, '', 10.5, 400, C.faint, 9);
  }
  // Seas, in spaced italics.
  ctx.save(); const named = new Set();
  for (const [lon, lat, name, , rot] of waterLabels) {
    if (k < .3 && named.has(name)) continue; // far out, each sea is named once
    const x = sx(PX(lon)), y = sy(PY(lat)); if (x < -100 || y < -40 || x > W + 100 || y > H + 40) continue;
    const big = /Ocean|Sea of Japan|Okhotsk/.test(name);
    if (!big && k < .3) continue;
    ctx.font = `italic ${big ? 14 : 12}px Georgia, serif`; ctx.letterSpacing = big ? '3px' : '1.5px';
    const w = ctx.measureText(name).width, b = [x - w / 2 - 4, y - 10, x + w / 2 + 4, y + 10];
    if (!free(b)) continue;
    // Only on open water: skip a name whose middle or ends would fall on land.
    world(); const probe = [[x, y], [b[0], y], [b[2], y], [(x + b[0]) / 2, y], [(x + b[2]) / 2, y]];
    if (probe.some(([qx, qy]) => ctx.isPointInPath(land, qx * ratio, qy * ratio))) { screen(); continue; }
    // ...and clear of the journey, so no sea name crosses the line (it can in the narrow straits when far out).
    ctx.lineWidth = px(18); if (probe.some(([qx, qy]) => ctx.isPointInStroke(routeLine, qx * ratio, qy * ratio))) { screen(); continue; }
    boxes.push(b); named.add(name);
    ctx.setTransform(ratio, 0, 0, ratio, x * ratio, y * ratio); ctx.rotate((rot * Math.PI) / 180 * .4);
    ctx.fillStyle = C.water; ctx.textAlign = 'center'; ctx.fillText(name, 0, 0); ctx.textAlign = 'left';
  }
  ctx.letterSpacing = '0px'; ctx.restore();
}

/* ---------- Interface ---------- */
const nav = $('#jm-travel nav');
let marks, jumps, buttons;
function setUpInterface() {
  const m = trip.meta;
  marks = [...trip.regions, [WHOLE, 'Whole journey', '日本']]; jumps = [...trip.jumps, 100];
  nav.textContent = '';
  buttons = marks.map(([, name], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${name}</span>`; b.setAttribute('aria-label', name);
    b.onclick = () => go(jumps[i]); nav.appendChild(b); return b;
  });
  canvas.setAttribute('aria-label', `Map of the journey from ${m.from} to ${m.to}`);
  $('#jm-list').innerHTML = S.map((s) => `<li>${s.name}</li>`).join('');
  for (const b of root.querySelectorAll('#jm-trips button')) b.setAttribute('aria-pressed', String(b.dataset.trip === m.id));
  setUpFilm();
  legend();
  shownRegion = shownPlace = ''; shownMark = -1;
}
let shownRegion = '', shownPlace = '', shownMark = -1;
function interface_(me) {
  const regions = trip.regions, n = regions.length;
  let r = 0; while (r < n - 1 && regions[r + 1][0] <= progress) r++;
  const whole = progress > WHOLE, region = whole ? '' : `${regions[r][1]} <span lang="ja">${regions[r][2]}</span>`;
  if (region !== shownRegion) { $('#jm-region').innerHTML = shownRegion = region; }
  const at = S[Math.min(S.length - 1, me.i + (me.f > .5 ? 1 : 0))];
  const place = whole ? 'The whole journey' : L[me.i] && L[me.i].segs.some((g) => g.kind === 'flight') && me.f > .12 && me.f < .9 && trip.meta.flight ? trip.meta.flight : `<b>${at.name}</b> <span lang="ja">${at.kanji}</span>`;
  if (place !== shownPlace) $('#jm-place').innerHTML = shownPlace = place;
  const mark = whole ? n : r;
  if (mark !== shownMark) { shownMark = mark; buttons.forEach((b, i) => { b.classList.toggle('past', i < mark); if (i === mark) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
  const a = marks[r][0], b = marks[r + 1][0];
  nav.style.setProperty('--p', String(whole ? 1 : (r + clamp((progress - a) / (b - a))) / n));
  // Scale bar: a round distance about 100px long.
  const pxPerKm = (k * 400) / (111.32 * Math.cos((46.5 - cy / 500) * Math.PI / 180));
  const km = [5, 10, 20, 25, 50, 100, 200, 250, 500].reduce((a, b) => Math.abs(Math.log(a * pxPerKm / 100)) < Math.abs(Math.log(b * pxPerKm / 100)) ? a : b);
  $('#jm-distance').textContent = km + ' km'; $('#jm-rule').style.width = km * pxPerKm + 'px';
  $('#jm-hint').style.opacity = String(1 - smooth(progress / 2));
}

function draw() {
  const me = travel(Math.min(progress, S[S.length - 1].t));
  camera(me); base(); route(me); interface_(me); labels(me); inset(); moment(me);
}

/* ---------- The sheet: a paper margin round the map, a double neatline, and degree marks in the margin ---------- */
let M = 0; // the sheet's margin (none: the map runs to the edge; sheet() is kept but not drawn)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function sheet() {
  screen();
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, M); ctx.fillRect(0, H - M, W, M); ctx.fillRect(0, 0, M, H); ctx.fillRect(W - M, 0, M, H);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(M - .5, M - .5, W - 2 * M + 1, H - 2 * M + 1);
  ctx.globalAlpha = .35; ctx.lineWidth = .6; ctx.strokeRect(M - 3.5, M - 3.5, W - 2 * M + 7, H - 2 * M + 7); ctx.globalAlpha = 1;
  if (compact) return;
  // A degree mark wherever a graticule line meets the frame: longitude along the top and foot, latitude up the sides.
  const step = k > .25 ? 1 : 2;
  ctx.font = `400 9.5px ${SANS}`; ctx.fillStyle = C.muted; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
  for (let lon = 126; lon <= 150; lon += step) {
    const x = sx(PX(lon)); if (x < M + 24 || x > W - M - 24) continue;
    ctx.fillText(`${lon}°E`, x, M / 2 - 1); ctx.fillText(`${lon}°E`, x, H - M / 2 + 1);
    ctx.beginPath(); ctx.moveTo(x, M); ctx.lineTo(x, M + 5); ctx.moveTo(x, H - M); ctx.lineTo(x, H - M - 5); ctx.stroke();
  }
  for (let lat = 26; lat <= 48; lat += step) {
    const y = sy(PY(lat)); if (y < M + 24 || y > H - M - 24) continue;
    for (const [x0, rot] of [[M / 2 - 1, -Math.PI / 2], [W - M / 2 + 1, Math.PI / 2]]) { ctx.save(); ctx.translate(x0, y); ctx.rotate(rot); ctx.fillText(`${lat}°N`, 0, 0); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(M + 5, y); ctx.moveTo(W - M, y); ctx.lineTo(W - M - 5, y); ctx.stroke();
  }
  ctx.textAlign = 'left';
}

/* ---------- The locator: all Japan small, both trips, and the current view outlined ---------- */
const insetBox = $('#jm-inset');
function inset() {
  const b = insetBox.getBoundingClientRect(), o = canvas.getBoundingClientRect(); if (!b.width) return;
  const r = { left: b.left - o.left, top: b.top - o.top, width: b.width, height: b.height };
  const show = 1 - smooth((progress - ARRIVE) / 3); if (show <= 0) return;
  screen(); ctx.save(); ctx.globalAlpha = show;
  // A fine border round a paper mat (as the film's window below), then the sea.
  const mat = 1 + parseFloat(getComputedStyle(insetBox).getPropertyValue('--mat') || '4');
  ctx.fillStyle = C.paper; ctx.fillRect(r.left, r.top, r.width, r.height);
  ctx.strokeStyle = '#272b2866'; ctx.lineWidth = 1; ctx.strokeRect(r.left + .5, r.top + .5, r.width - 1, r.height - 1);
  ctx.fillStyle = '#c9dcdf'; ctx.fillRect(r.left + mat, r.top + mat, r.width - 2 * mat, r.height - 2 * mat);
  // Japan from 128.6°E to 146°E and 30.8°N to 45.8°N, fitted into the box.
  const x0 = PX(128.6), y0 = PY(45.8), s = Math.min((r.width - 12) / (PX(146) - x0), (r.height - 12) / (PY(30.8) - y0));
  const ox = r.left + 6 + ((r.width - 12) - (PX(146) - x0) * s) / 2 - x0 * s, oy = r.top + 6 - y0 * s;
  ctx.beginPath(); ctx.rect(r.left + mat, r.top + mat, r.width - 2 * mat, r.height - 2 * mat); ctx.clip();
  ctx.setTransform(s * ratio, 0, 0, s * ratio, ox * ratio, oy * ratio);
  ctx.fillStyle = C.lowland; ctx.fill(land); ctx.strokeStyle = C.coast; ctx.lineWidth = .6 / s; ctx.stroke(land);
  ctx.lineJoin = ctx.lineCap = 'round';
  for (const id of Object.keys(TRIPS)) {
    const p = fullRoute(id), mine = id === trip.meta.id;
    ctx.globalAlpha = show * (mine ? 1 : .3); ctx.lineWidth = (mine ? 1.3 : .9) / s;
    for (const kd of KINDS) { ctx.strokeStyle = KIND[kd]; ctx.stroke(p[kd]); }
  }
  // The view: the part of the map on screen.
  ctx.globalAlpha = show; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2 / s;
  ctx.strokeRect(cx - W / 2 / k, cy - H / 2 / k, W / k, H / k);
  ctx.restore();
}

/* ---------- A moment from the film near each stop it shows (data.moments, src/moments.cjs) ---------- */
const momentBox = $('#jm-moment'), momentFlip = momentBox.querySelector('.moment-flip'), momentImg = momentBox.querySelector('img'), momentPath = momentBox.querySelector('path');
let momentAngle = -40, momentSize = 0;
// The arm's directions, in order of preference: up and right, up and left, down and right, down and left.
const ARMS = [-40, -140, 40, 140];
// The bubble's outline in the arm's own frame (the traveller at the origin, the still's centre along +x): a paper rim
// round the still and a tail tapering to a point just off the traveller's dot, its sides curving into the circle.
function bubble(d, arm) {
  const R = d / 2 + 4, tip = 15, w = 24 * Math.PI / 180; // the tail meets the rim 24° either side of the axis
  const ax = arm - R * Math.cos(w), ay = R * Math.sin(w), mx = (tip + ax) / 2 + 6;
  const f = (n) => n.toFixed(2);
  return `M${tip} 0 Q${f(mx)} ${f(ay * .3)} ${f(ax)} ${f(ay)} A${R} ${R} 0 1 0 ${f(ax)} ${f(-ay)} Q${f(mx)} ${f(-ay * .3)} ${tip} 0Z`;
}
// The whole bubble swings in the plane of the screen about the traveller's dot as it fades: out (swinging on past),
// then in again with the next still (swinging up into place). A still asked for while one is swinging out waits for it.
const TURN = 'rotate';
let wanted = null, showing = null, leaving = null;
function enter(src) {
  for (const an of momentFlip.getAnimations()) an.cancel();
  momentImg.src = src; showing = src;
  momentFlip.animate([{ transform: `${TURN}(-14deg)`, opacity: 0 }, { transform: `${TURN}(0deg)`, opacity: 1 }], { duration: 150, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'forwards' });
}
function want(src) {
  if (src === wanted) return;
  wanted = src;
  if (leaving) return;
  if (!showing) { if (src) enter(src); return; }
  const now = +getComputedStyle(momentFlip).opacity;
  for (const an of momentFlip.getAnimations()) an.cancel();
  leaving = momentFlip.animate([{ transform: `${TURN}(0deg)`, opacity: now }, { transform: `${TURN}(12deg)`, opacity: 0 }], { duration: 100, easing: 'ease-in', fill: 'forwards' });
  leaving.onfinish = () => { leaving = null; showing = null; if (wanted) enter(wanted); };
}
function moment(me) {
  // Only while the film beside the map isn't following the journey (phones, narrow screens, reduced motion).
  const pics = following() ? null : data.moments[trip.meta.id];
  // The stop with a still nearest the traveller, within a little over a stop's spacing.
  let s = null;
  if (pics && progress < ARRIVE) { let gap = 1.3; for (const st of S) { const g = Math.abs(progress - st.t); if (pics[st.name] && g < gap) { gap = g; s = st; } } }
  const x = sx(me.x), y = sy(me.y);
  momentBox.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  want(s ? pics[s.name] : null);
  if (!s) return;
  const d = compact ? 88 : 128, arm = d / 2 + (compact ? 34 : 46), h = d / 2 + 8;
  if (momentSize !== d) { momentSize = d; momentPath.setAttribute('d', bubble(d, arm)); }
  // Keep the arm's direction while the still stays clear of the edges and the panels; otherwise turn it to the first
  // direction that is clear, the short way round.
  const o = canvas.getBoundingClientRect();
  const ui = [...root.querySelectorAll('#jm-label, #jm-travel, #jm-scale, #jm-trips, #jm-inset')].map((e) => e.getBoundingClientRect()).filter((r) => r.width)
    .map((r) => ({ left: r.left - o.left, top: r.top - o.top, right: r.right - o.left, bottom: r.bottom - o.top }));
  const clear = (a) => {
    const r = (a * Math.PI) / 180, px_ = x + Math.cos(r) * arm, py_ = y + Math.sin(r) * arm;
    if (px_ - h < 6 || py_ - h < 6 || px_ + h > W - 6 || py_ + h > H - 6) return false;
    return !ui.some((b) => px_ + h > b.left && px_ - h < b.right && py_ + h > b.top && py_ - h < b.bottom);
  };
  if (!clear(momentAngle)) {
    const a = ARMS.find(clear) ?? ARMS.find((a) => { const r = (a * Math.PI) / 180, py_ = y + Math.sin(r) * arm; return py_ - h > 6 && py_ + h < H - 6; }) ?? -40;
    momentAngle = a + 360 * Math.round((momentAngle - a) / 360);
    momentBox.style.setProperty('--a', momentAngle + 'deg');
  }
}

/* ---------- The film: the right side at full height; its muted loop plays while the chapter is in view ---------- */
// As on the other Lifestyle chapters (film.tsx): a muted loop plays on desktop without reduced motion or data saver,
// only while this chapter is the one in view; Watch (japan-map-scene.tsx) opens the whole film with sound. Only a trip
// with a film shows it; the map's area (#jm-stage) narrows to make room for it.
const section = $('#jm-film-section'), loop = $('#jm-film-loop');
const wide = matchMedia('(min-width: 900px)'), saver = navigator.connection;
let dialogOpen = false;
const active = () => !!chapter && chapter.hasAttribute('data-active');
// Whether the muted film beside the map plays, the map following it.
const following = () => !!trip.meta.film && wide.matches && !reduced.matches && !saver?.saveData;
function setUpFilm() {
  const f = trip.meta.film;
  root.classList.toggle('has-film', !!f);
  section.classList.toggle('away', !f); section.inert = !f;
  ambient();
}
function ambient() {
  const f = trip.meta.film, on = following() && active() && !dialogOpen;
  if (!following() && tracking) track(false); else followButton.hidden = tracking || !following() || !timeline.length;
  if (on) { if (!loop.getAttribute('src')) loop.src = f.src; loop.hidden = false; loop.play().catch(() => {}); }
  else { loop.pause(); loop.hidden = !loop.getAttribute('src') || !f || !following(); }
}

/* ---------- The map follows the film ---------- */
// While the muted film plays beside the map, the traveller goes where the film is, scene by scene (the trip's scenes),
// the page scrolling with it. Scrolling takes the map back: the film plays on, out of step, until Follow the film puts
// the map back where the film is. Arriving at the chapter's start and resting there, the film starts from its
// beginning with the map following. Not on phones, narrow screens or with reduced motion (the bubbles show the
// film's moments there instead).
let tracking = false, trackY = -1, timeline = [], started = false, alive = true;
const followButton = $('#jm-follow');
// The film's time to the journey's scroll share: at a stop through its scene, travelling between scenes. Where one
// scene cuts straight to the next place, the traveller sets off in the last moment of the earlier scene, so it is
// there by the first shot of the next. Before the first scene, the start; after the last, on to the whole journey.
function makeTimeline() {
  timeline = [];
  const sc = trip.meta.film ? trip.scenes : [];
  if (!sc.length) return;
  const at = (name) => S.find((st) => st.name === name).t;
  timeline.push([0, 0]);
  sc.forEach(([name, a, e], i) => {
    const next = sc[i + 1], leave = next && next[1] - e < 1 ? Math.max(a + .4, next[1] - 1.1) : e;
    timeline.push([a, at(name)], [leave, at(name)]);
  });
  const end = sc[sc.length - 1][2];
  timeline.push([end + 3.4, WHOLE], [end + 6.3, 100]);
}
function filmShare(time) {
  let i = 0; while (i < timeline.length - 2 && timeline[i + 1][0] <= time) i++;
  const [f0, t0] = timeline[i], [f1, t1] = timeline[i + 1];
  return clamp(t0 + (t1 - t0) * clamp((time - f0) / Math.max(f1 - f0, .001)), 0, 100);
}
function track(on) {
  tracking = on && following() && active() && timeline.length > 0;
  followButton.hidden = tracking || !following() || !timeline.length;
  if (tracking) requestAnimationFrame(trackFrame);
}
function trackFrame() {
  if (!tracking || !alive) return;
  if (!dialogOpen && loop.readyState >= 1) {
    target = filmShare(loop.currentTime);
    trackY = Math.round(trackTop() + (target / 100) * length); scrollTo(0, trackY); paint();
  }
  requestAnimationFrame(trackFrame);
}
followButton.onclick = () => { loop.play().catch(() => {}); track(true); };
loop.addEventListener('ended', () => { tracking = false; followButton.hidden = true; });
// Arriving: once the reader rests at the chapter's start, the film begins and the map follows it.
let restTimer = 0;
function rested() {
  if (started || tracking || !following() || !active() || target > .5 || dialogOpen) return;
  started = true;
  const start = () => { loop.currentTime = 0; loop.play().catch(() => {}); track(true); };
  if (loop.readyState >= 1) start(); else loop.addEventListener('loadedmetadata', start, { once: true });
}
// Leaving the chapter stops the film and the following; coming back to its start begins them again.
const chapterWatch = new MutationObserver(() => { if (!active()) { started = false; track(false); } ambient(); settle(); });
if (chapter) chapterWatch.observe(chapter, { attributeFilter: ['data-active'] });
function settle() { clearTimeout(restTimer); restTimer = setTimeout(rested, 700); }

function go(p) {
  if (reduced.matches) { current = target = progress = p; needsDraw = true; paint(); return; }
  scrollTo({ top: trackTop() + (length * p) / 100, behavior: 'smooth' });
}

/* ---------- Scroll and size: the journey runs over the chapter's track, the map pinned in its stage ---------- */
const track_ = root.closest('#jm-track'), stage = $('#jm-stage');
const trackTop = () => track_.getBoundingClientRect().top + scrollY;
let frame = 0, last = 0;
function render(t) {
  frame = 0; if (!alive) return;
  const dt = last ? clamp(t - last, 1, 50) : 16; last = t;
  if (current !== target) { current += (target - current) * (1 - Math.exp(-dt / 60)); if (Math.abs(target - current) < .002) current = target; needsDraw = true; }
  if (swap.e < 1) { swap.e = Math.min(1, (t - swap.start) / SWAP_MS); swap.e = swap.e >= 1 ? 1 : smooth(swap.e); needsDraw = true; }
  if (needsDraw) { needsDraw = false; progress = current; draw(); }
  if (current !== target || swap.e < 1) paint(); else last = 0;
}
function paint() { if (!frame && alive) frame = requestAnimationFrame(render); }
// The canvas fills the map's area, which narrows when the film stands beside it.
function size() {
  const r = stage.getBoundingClientRect(); compact = innerWidth <= 700;
  ratio = Math.min(devicePixelRatio || 1, 2);
  if (r.width === W && r.height === H && canvas.width === Math.round(W * ratio)) return;
  W = r.width; H = r.height;
  canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
  needsDraw = true; paint();
}
const sizes = new ResizeObserver(size); sizes.observe(stage);
function fromScroll() { if (!reduced.matches && !tracking) { target = 100 * clamp((scrollY - trackTop()) / length); paint(); } }
function resize() {
  size();
  // The scroll for a whole trip, the same for every trip: about eight screens (nine on phones); none with reduced
  // motion, where the map shows the whole journey.
  length = reduced.matches ? 1 : Math.round(clamp(H, 660, 1000) * (compact ? 9 : 8));
  track_.style.height = (reduced.matches ? H : H + length) + 'px';
  if (reduced.matches) current = target = 100; else { fromScroll(); current = target; }
  needsDraw = true; paint();
}
function onScroll() {
  // A scroll that isn't the film's own is the reader's: the map is theirs until they follow the film again.
  if (tracking && Math.abs(scrollY - trackY) > 2) track(false);
  fromScroll(); settle();
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', resize);
const motionChange = () => { resize(); ambient(); };
reduced.addEventListener('change', motionChange); wide.addEventListener('change', ambient); saver?.addEventListener?.('change', ambient);

/* ---------- Choosing a trip: the scroll stays where it is, since every trip uses the same scroll ---------- */
$('#jm-trips').innerHTML = ['2024', '2023'].map((id) => TRIPS[id]).map((t) => `<button type="button" data-trip="${t.meta.id}">${t.meta.label}</button>`).join('');
function choose(id) {
  if (id === trip.meta.id) return;
  Object.assign(swap, { from: trip.meta.id, start: performance.now(), cx, cy, k, e: reduced.matches ? 1 : 0 });
  loadTrip(id); setUpInterface(); makeTimeline(); track(false);
  needsDraw = true; paint();
}
for (const b of root.querySelectorAll('#jm-trips button')) b.onclick = () => choose(b.dataset.trip);
// 2024–25 opens by default.
loadTrip('2024'); makeTimeline(); setUpInterface();
// No sliding on the first load: the film starts in place.
root.classList.add('still'); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('still')));
resize(); settle();

/* ---------- Legend: the kinds of transport the trip uses ---------- */
function legend() {
  // The same legend for every trip: every kind of transport (an unknown leg only where a trip has one).
  const used = KINDS.filter((kd) => kd !== 'unknown' || L.some((l) => l.segs.some((g) => g.kind === kd)));
  $('#jm-legend').innerHTML = used.map((kd) => {
    const d = DASH[kd] ? `stroke-dasharray="${DASH[kd].map((n) => n * 1.6).join(' ')}"` : '';
    return `<li><svg width="22" height="6" aria-hidden="true"><line x1="1" y1="3" x2="21" y2="3" stroke="${KIND[kd]}" stroke-width="${kd === 'shinkansen' ? 3 : 2.4}" stroke-linecap="round" ${d}/></svg>${KIND_NAME[kd]}</li>`;
  }).join('');
}

return {
  // Watch's dialog (japan-map-scene.tsx) pauses the loop and the following while it is open.
  dialog(open) { dialogOpen = open; if (open) loop.pause(); ambient(); },
  destroy() {
    alive = false; tracking = false; cancelAnimationFrame(frame); clearTimeout(restTimer);
    removeEventListener('scroll', onScroll); removeEventListener('resize', resize);
    reduced.removeEventListener('change', motionChange); wide.removeEventListener('change', ambient); saver?.removeEventListener?.('change', ambient);
    sizes.disconnect(); chapterWatch.disconnect(); loop.pause();
  },
};
}
