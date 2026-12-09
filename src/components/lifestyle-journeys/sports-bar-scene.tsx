import type { CSSProperties, ReactNode } from "react";
import Film from "./film";
import { Label, scene, type Clip } from "./scene";
import s from "./journeys.module.css";
import bar from "./sports-bar.module.css";

/*
 * 04 European favourites: a sports bar (in progress, 8 December 2026, author's direction), after the bar in the
 * author's Budapest film (about 1:24, "From chance encounters,"). One flat wall (no side walls or ceiling, author
 * request): a large projector screen low in the middle under its white roller case, dark wood panelling below a dado
 * rail, festoon lights along the top. The Budapest film is on the big screen; the other films fill as much of the wall
 * as they can (author request, 8 December 2026, when the table and glasses were removed): two TVs above the projector
 * either side of the chalkboard title, and framed prints in tidy columns either side (oak with a mat, black poster
 * frames, gilt) running down to the screen. On portrait stages a dartboard and a scarf on a peg fill the corners by the
 * chalkboard. Nothing carries lettering except the chalkboard.
 *
 * The wall is square to the viewer, so its pieces are laid out directly in world units: `row` sizes a row of frames
 * so that it fills its width exactly, all sharing one outer height. The screen and its fittings are projected from a
 * model in metres (`proj`, X right, Y up from the floor, Z away). Wide and tall (portrait) frames are two cameras and
 * two arrangements.
 *
 * Scroll: the room darkens, the picture comes up on the big screen and the screens above it come on one after
 * another (opacity only;
 * sports-bar.module.css). Every film loops muted while the chapter is active (Film's ambient rules); the wall films
 * loop small silent copies (public/videos/lifestyle/loops/, 640 × 360 or 288 × 512) so nine videos stay light to
 * decode, and only the big screen shows a Watch button (author request, 8 December 2026). The wall films still open
 * their full film with sound when clicked.
 */

const clip = (name: string, alt: string, portrait = false): Clip => ({
  src: `/videos/lifestyle/${name}.mp4`, poster: `/videos/lifestyle/${name}.jpg`,
  width: portrait ? 720 : 1280, height: portrait ? 1280 : 720, alt,
});

const budapest = clip("budapest", "On Life & Living: a solo week in Budapest");
/* The films on the wall, each with the frame it hangs in (the same in both arrangements). */
const wallFilms = [
  clip("paris-burns", "Red flares lighting a Paris crowd after dark"),
  clip("dolomites", "Evening light over the Dolomites"),
  clip("flags", "Flags strung across a narrow street", true),
  clip("sample_2", "Sunlight between buildings on a city street", true),
  clip("sunsets-in-paris", "A couple beside the water at sunset in Paris"),
  clip("short-1-1", "Bridges over a river at sunset"),
  clip("sample_3", "A gilded church interior", true),
  clip("sample1", "A passenger looking out across the water"),
];

/* ---------- The model, in metres ---------- */
const BACK = 7, DADO = 1.15;
const IMAGE = { X: 0, W: 3.1, H: 3.1 * 9 / 16, Y0: .6 }; /* the projected picture */
/* The screen round it: matte fabric a little wider than the picture, a black drop above it, the roller case on top. */
const SCREEN = { fabricW: IMAGE.W + .22, caseW: IMAGE.W + .38, top: IMAGE.Y0 + IMAGE.H + .04, caseY: IMAGE.Y0 + IMAGE.H + .2 };

type V = [number, number, number];
/** A camera: position (x, eye height e), focal length f in world units, vanishing point (vx, vy). */
type Cam = { x: number; e: number; f: number; vx: number; vy: number };
type Kind = "tv" | "oak" | "black" | "gilt";
/** Each wall film's frame, in wallFilms order. */
const KIND: Kind[] = ["tv", "tv", "black", "black", "oak", "gilt", "gilt", "oak"];
/** A wall piece: which film, its outer top-left corner and its picture's width, in world units. */
type Piece = { film: number; kind: Kind; x: number; y: number; w: number };
type Layout = {
  W: number; H: number; cam: Cam;
  decor: Piece[];
  chalk: { x: number; y: number; w: number; h: number };
  dartboard?: { x: number; y: number; r: number };
  scarf?: { x: number; y: number; len: number };
  festoon: { y: number; sag: number; span: number };
};

/* Each frame's border (moulding plus mat) in world units, and the gap between neighbouring frames. */
const BORDER: Record<Kind, number> = { tv: 7, oak: 22, black: 7, gilt: 15 };
const GAP = 28;

/**
 * A tidy row of frames between x0 and x1, all with the same outer height: the height that makes the row fill its width
 * exactly, or a given height with the row centred. `at(y)` hangs it with its top edge at y.
 */
function row(films: number[], x0: number, x1: number, height?: number) {
  const a = films.map((i) => wallFilms[i].width / wallFilms[i].height), b = films.map((i) => BORDER[KIND[i]]);
  const sum = (f: (j: number) => number) => films.reduce((t, _, j) => t + f(j), 0);
  const gaps = GAP * (films.length - 1);
  const h = height ?? (x1 - x0 - gaps - sum((j) => 2 * b[j]) + sum((j) => 2 * a[j] * b[j])) / sum((j) => a[j]);
  const w = films.map((_, j) => a[j] * (h - 2 * b[j])); /* picture widths */
  const total = sum((j) => w[j] + 2 * b[j]) + gaps;
  return {
    h,
    at: (y: number): Piece[] => {
      let x = (x0 + x1 - total) / 2;
      return films.map((film, j) => { const p = { film, kind: KIND[film], x, y, w: w[j] }; x += w[j] + 2 * b[j] + GAP; return p; });
    },
  };
}

/* Wide: the chalkboard over the middle of the projector between two TVs; down the left a pair of portraits and two
   landscapes, down the right a tall gilt portrait over a landscape, both columns ending level with each other. */
const wide: Layout = (() => {
  const top = 56, left: [number, number] = [24, 355], right: [number, number] = [1245, 1576];
  const cw = 214, cx = 800 - cw / 2; /* the chalkboard, centred over the screen */
  const tvL = row([0], 380, cx - GAP), tvR = row([1], cx + cw + GAP, 1220);
  const pair = row([2, 3], ...left), mid = row([4], ...left), low = row([5], ...left), last = row([7], ...right);
  const bottom = top + pair.h + GAP + mid.h + GAP + low.h;
  const tallOne = row([6], ...right, bottom - top - GAP - last.h);
  return {
    W: 1600, H: 900, cam: { x: -.25, e: 1.35, f: 1688, vx: 740, vy: 600 },
    decor: [
      ...tvL.at(top), ...tvR.at(top),
      ...pair.at(top), ...mid.at(top + pair.h + GAP), ...low.at(bottom - low.h),
      ...tallOne.at(top), ...last.at(bottom - last.h),
    ],
    chalk: { x: cx, y: top, w: cw, h: tvL.h },
    festoon: { y: -4, sag: 16, span: 400 },
  };
})();

/* Tall: the chalkboard between the dartboard and the scarf, then three full-width rows of films above the projector. */
const tall: Layout = (() => {
  /* Everything starts low enough that the chapter tag (top right, fixed) clears the scarf on portrait tablets. */
  const x0 = 40, x1 = 860, chalk = { x: 230, y: 100, w: 440, h: 136 }, gap = 32;
  const rows = [row([0, 1], x0, x1), row([2, 4, 3], x0, x1), row([5, 6, 7], x0, x1)];
  let y = chalk.y + chalk.h + gap;
  const decor = rows.flatMap((r) => { const placed = r.at(y); y += r.h + gap; return placed; });
  return {
    W: 900, H: 1560, cam: { x: 0, e: 1.35, f: 1370, vx: 450, vy: 1321 },
    decor, chalk,
    dartboard: { x: 135, y: 168, r: 58 },
    scarf: { x: 738, y: 108, len: 116 },
    festoon: { y: -8, sag: 18, span: 300 },
  };
})();

const pictureH = (film: Clip, w: number) => w * film.height / film.width;
const outer = (p: Piece, film: Clip) => ({ w: p.w + 2 * BORDER[p.kind], h: pictureH(film, p.w) + 2 * BORDER[p.kind] });

/* ---------- Projection ---------- */
const proj = (c: Cam, [X, Y, Z]: V): [number, number] => [c.vx + c.f * (X - c.x) / Z, c.vy - c.f * (Y - c.e) / Z];
const pts = (c: Cam, ...v: V[]) => v.map((p) => proj(c, p).map((n) => n.toFixed(1)).join(",")).join(" ");
/** A rectangle square to the viewer, by its centre and size in metres, as a box in world units. */
const flat = (c: Cam, X: number, Y: number, Z: number, W: number, H: number) => {
  const [x, y] = proj(c, [X - W / 2, Y + H / 2, Z]);
  return { x, y, w: c.f * W / Z, h: c.f * H / Z };
};

/** A box's visible faces: the sides and top or underside the camera can see, then its front. */
function Solid({ c, x: [x0, x1], y: [y0, y1], z: [z0, z1], front, side, under, top, rx = 0 }: {
  c: Cam; x: number[]; y: number[]; z: number[]; front?: string; side: string; under?: string; top?: string; rx?: number;
}) {
  const f = flat(c, (x0 + x1) / 2, (y0 + y1) / 2, z0, x1 - x0, y1 - y0);
  return (
    <>
      {x1 < c.x && <polygon points={pts(c, [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0])} fill={side} />}
      {x0 > c.x && <polygon points={pts(c, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0])} fill={side} />}
      {y0 > c.e && <polygon points={pts(c, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1])} fill={under ?? side} />}
      {y1 < c.e && <polygon points={pts(c, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])} fill={top ?? side} />}
      {front && <rect x={f.x} y={f.y} width={f.w} height={f.h} rx={rx * c.f / z0} fill={front} />}
    </>
  );
}

/* ---------- Wall pieces ---------- */

/** A frame of the given kind round a picture box; the film itself is HTML laid over the picture. */
function Frame({ p, film, id }: { p: Piece; film: Clip; id: string }) {
  const b = BORDER[p.kind], o = outer(p, film);
  const { x, y } = p, px = x + b, py = y + b, pw = p.w, ph = pictureH(film, pw);
  const g = (name: string) => `url(#${id}-${name})`;
  /* Hung on a cord from a nail (the TV is bolted flat to the wall: its cable drops instead). */
  const hanger = p.kind === "tv"
    ? <path d={`M${x + o.w * .72} ${y + o.h} c0 22 -5 38 -3 64`} stroke="#0c0c0c" strokeWidth="3" fill="none" />
    : <g>
        <path d={`M${x + o.w * .22} ${y + 3} L${x + o.w / 2} ${y - Math.min(22, o.h * .14)} L${x + o.w * .78} ${y + 3}`} stroke="#8d877a" strokeOpacity=".55" strokeWidth="1.2" fill="none" />
        <circle cx={x + o.w / 2} cy={y - Math.min(22, o.h * .14) - 1} r="2.2" fill="#9a958a" />
      </g>;
  return (
    <g>
      {hanger}
      {/* Contact shadow and a soft cast shadow down and to the right. */}
      <rect x={x + 5} y={y + 8} width={o.w} height={o.h} rx={p.kind === "tv" ? 4 : 1} fill="#000" opacity=".42" />
      <rect x={x + 1.5} y={y + 2} width={o.w} height={o.h} rx={p.kind === "tv" ? 4 : 1} fill="#000" opacity=".5" />
      {p.kind === "tv" && <>
        <rect x={x} y={y} width={o.w} height={o.h} rx="4" fill="#0a0a0a" />
        <rect x={x + .5} y={y + .5} width={o.w - 1} height={o.h - 1} rx="4" fill="none" stroke="#3b3a37" />
        <rect x={x + 2} y={y + .8} width={o.w - 4} height="1" fill="#fff" opacity=".12" />
        <circle cx={x + o.w - 10} cy={y + o.h - 3.5} r="1.4" fill="#e85a3c" opacity=".8" />
      </>}
      {p.kind === "black" && <>
        <rect x={x} y={y} width={o.w} height={o.h} fill="#121212" />
        <rect x={x + .5} y={y + .5} width={o.w - 1} height={o.h - 1} fill="none" stroke="#4a4946" strokeWidth="1" />
      </>}
      {p.kind === "oak" && <>
        <rect x={x} y={y} width={o.w} height={o.h} fill={g("oak")} />
        <rect x={x + .5} y={y + .5} width={o.w - 1} height={o.h - 1} fill="none" stroke="#c9a674" strokeOpacity=".55" />
        <rect x={x + 9} y={y + 9} width={o.w - 18} height={o.h - 18} fill="#d9d4c8" />
        <rect x={px - 2} y={py - 2} width={pw + 4} height={ph + 4} fill="none" stroke="#b9b3a5" strokeWidth="2" />
      </>}
      {p.kind === "gilt" && <>
        <rect x={x} y={y} width={o.w} height={o.h} fill={g("gilt")} />
        <rect x={x + 2.5} y={y + 2.5} width={o.w - 5} height={o.h - 5} fill="none" stroke="#f3d98c" strokeOpacity=".7" strokeWidth="1.4" />
        <rect x={x + 6} y={y + 6} width={o.w - 12} height={o.h - 12} fill="none" stroke="#6b4b18" strokeWidth="2.4" strokeDasharray="2 2.2" />
        <rect x={px - 3} y={py - 3} width={pw + 6} height={ph + 6} fill="none" stroke="#e8c96e" strokeWidth="1.5" />
        {[[x, y], [x + o.w, y], [x, y + o.h], [x + o.w, y + o.h]].map(([cx, cy], i) => (
          <circle key={i} cx={cx + (i % 2 ? -7.5 : 7.5)} cy={cy + (i > 1 ? -7.5 : 7.5)} r="4.2" fill="#f0d27a" stroke="#7a5618" strokeWidth="1" />
        ))}
      </>}
      <rect x={px} y={py} width={pw} height={ph} fill="#000" />
    </g>
  );
}

/** A dartboard: twenty alternating segments, red and green doubles and trebles, a bull; the number ring left blank. */
function Dartboard({ x, y, r }: { x: number; y: number; r: number }) {
  const wedge = (i: number, r0: number, r1: number) => {
    const a0 = (i - .5) / 20 * Math.PI * 2 - Math.PI / 2, a1 = (i + .5) / 20 * Math.PI * 2 - Math.PI / 2;
    const p = (a: number, rr: number) => `${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
    return `M${p(a0, r0)} L${p(a0, r1)} A${r1} ${r1} 0 0 1 ${p(a1, r1)} L${p(a1, r0)} A${r0} ${r0} 0 0 0 ${p(a0, r0)}Z`;
  };
  const board = r * .78;
  return (
    <g>
      <circle cx={x + 4} cy={y + 7} r={r} fill="#000" opacity=".45" />
      <circle cx={x} cy={y} r={r} fill="#141414" />
      <circle cx={x} cy={y} r={r - 1} fill="none" stroke="#3a3936" />
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i}>
          <path d={wedge(i, board * .1, board)} fill={i % 2 ? "#cdbf9c" : "#1d1b18"} />
          <path d={wedge(i, board * .9, board)} fill={i % 2 ? "#2f6b3d" : "#9c2a24"} />
          <path d={wedge(i, board * .54, board * .63)} fill={i % 2 ? "#2f6b3d" : "#9c2a24"} />
        </g>
      ))}
      <circle cx={x} cy={y} r={board * .1} fill="#2f6b3d" />
      <circle cx={x} cy={y} r={board * .045} fill="#9c2a24" />
      <circle cx={x} cy={y} r={board} fill="none" stroke="#b8b5ae" strokeOpacity=".5" strokeWidth=".8" />
      <circle cx={x - r * .3} cy={y - r * .35} r={r * .9} fill="#fff" opacity=".04" />
    </g>
  );
}

/** A plain striped scarf hung by its middle from a peg, two tails with fringed ends. */
function Scarf({ x, y, len }: { x: number; y: number; len: number }) {
  const tail = (dx: number, l: number, key: string) => (
    <g key={key}>
      <rect x={x + dx} y={y + 6} width="26" height={l} fill="#7d1f2b" />
      {Array.from({ length: Math.floor(l / 26) }, (_, i) => <rect key={i} x={x + dx} y={y + 18 + i * 26} width="26" height="11" fill="#e6dcc6" />)}
      {Array.from({ length: 6 }, (_, i) => <rect key={`f${i}`} x={x + dx + 1.5 + i * 4.4} y={y + 6 + l} width="1.6" height="10" fill="#7d1f2b" />)}
      <rect x={x + dx} y={y + 6} width="3" height={l} fill="#fff" opacity=".08" />
      <rect x={x + dx + 23} y={y + 6} width="3" height={l} fill="#000" opacity=".25" />
    </g>
  );
  return (
    <g>
      <rect x={x + 4} y={y + 10} width="56" height={len} fill="#000" opacity=".35" />
      {tail(0, len, "a")}{tail(28, len - 18, "b")}
      <path d={`M${x - 2} ${y + 10} q30 -16 58 0 v8 q-28 -12 -58 0z`} fill="#6a1a24" />
      <circle cx={x + 27} cy={y + 2} r="4" fill="#3a3530" /><rect x={x + 25} y={y - 2} width="4" height="7" fill="#58524a" />
    </g>
  );
}

/** Festoon lights: a dark cable sagging between hooks, warm bulbs hanging along it. */
function Festoon({ y, sag, span, W }: { y: number; sag: number; span: number; W: number }) {
  const runs: ReactNode[] = [];
  for (let x0 = -span, n = 0; x0 < W + span; x0 += span, n++) {
    const x1 = x0 + span, mx = x0 + span / 2;
    runs.push(<path key={`c${n}`} d={`M${x0} ${y} Q${mx} ${y + sag * 2} ${x1} ${y}`} stroke="#0b0a09" strokeWidth="2" fill="none" />);
    for (let t = .1; t < 1; t += .2) {
      const bx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1;
      const by = (1 - t) ** 2 * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
      runs.push(
        <g key={`b${n}-${t.toFixed(1)}`}>
          <rect x={bx - 1.8} y={by} width="3.6" height="4" fill="#1a1816" />
          <circle cx={bx} cy={by + 9} r="9" fill="#ffcf7a" opacity=".14" />
          <ellipse cx={bx} cy={by + 9} rx="3.6" ry="4.8" fill="#ffe2a8" />
        </g>,
      );
    }
  }
  return <g>{runs}</g>;
}

/* ---------- The room: one flat wall, the big screen and its fittings, the wall pieces ---------- */
function Room({ L, id }: { L: Layout; id: string }) {
  const c = L.cam, far = 3000;
  const [, dado] = proj(c, [0, DADO, BACK]);
  const [, floor] = proj(c, [0, 0, BACK]);
  const k = c.f / BACK; /* world units per metre on the wall */
  const img = flat(c, IMAGE.X, IMAGE.Y0 + IMAGE.H / 2, BACK, IMAGE.W, IMAGE.H);
  const g = (name: string) => `url(#${id}-${name})`;
  const hem = IMAGE.Y0 - .07; /* the fabric's bottom edge, just above the weighted bar */
  const fab = flat(c, 0, (hem + SCREEN.caseY) / 2, BACK - .02, SCREEN.fabricW, SCREEN.caseY - hem);
  const drop = flat(c, 0, (SCREEN.top + SCREEN.caseY) / 2, BACK - .02, SCREEN.fabricW, SCREEN.caseY - SCREEN.top);
  const edge = flat(c, 0, IMAGE.Y0 + IMAGE.H / 2, BACK - .02, IMAGE.W + .08, IMAGE.H + .08);

  return (
    <svg className={`${bar.room} ${bar[id]}`} viewBox={`0 0 ${L.W} ${L.H}`} overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-paint`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1815" /><stop offset=".7" stopColor="#24201b" /><stop offset="1" stopColor="#1e1a16" />
        </linearGradient>
        <pattern id={`${id}-plaster`} width="43" height="39" patternUnits="userSpaceOnUse">
          <rect x="3" y="5" width="2" height="1" fill="#fff" opacity=".04" /><rect x="19" y="14" width="3" height="1" fill="#000" opacity=".12" />
          <rect x="31" y="27" width="2" height="2" fill="#fff" opacity=".035" /><rect x="11" y="30" width="1" height="2" fill="#000" opacity=".12" />
          <rect x="27" y="3" width="1" height="1" fill="#fff" opacity=".05" /><rect x="38" y="18" width="2" height="1" fill="#000" opacity=".1" />
        </pattern>
        <pattern id={`${id}-boards`} width={(.15 * k).toFixed(2)} height="40" patternUnits="userSpaceOnUse">
          <rect width="1.2" height="40" fill="#0f0905" /><rect x="1.2" width="1" height="40" fill="#4a3424" opacity=".45" />
        </pattern>
        <radialGradient id={`${id}-spill`} gradientUnits="userSpaceOnUse" cx={img.x + img.w / 2} cy={img.y + img.h / 2} r={img.w * .95}>
          <stop offset="0" stopColor="#d9e0ea" stopOpacity=".12" /><stop offset=".55" stopColor="#d9e0ea" stopOpacity=".05" /><stop offset="1" stopColor="#d9e0ea" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-fabric`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9b6ad" /><stop offset=".5" stopColor="#cfccc3" /><stop offset="1" stopColor="#b3b0a7" />
        </linearGradient>
        <linearGradient id={`${id}-case`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c4c3bd" /><stop offset=".45" stopColor="#b2b1ab" /><stop offset="1" stopColor="#85847f" />
        </linearGradient>
        <linearGradient id={`${id}-oak`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9c7646" /><stop offset=".5" stopColor="#7d5a34" /><stop offset="1" stopColor="#5f4226" />
        </linearGradient>
        <linearGradient id={`${id}-gilt`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9b45a" /><stop offset=".35" stopColor="#a67d2e" /><stop offset=".6" stopColor="#c9a24a" /><stop offset="1" stopColor="#6e4f1a" />
        </linearGradient>
        <radialGradient id={`${id}-slate`} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor="#363b38" /><stop offset="1" stopColor="#1b1f1d" />
        </radialGradient>
      </defs>

      {/* The wall: dark paint above a dado rail, dark wood panelling below, a skirting at the floor. */}
      <rect x={-far} y={-far} width={L.W + 2 * far} height={far + dado} fill={g("paint")} />
      <rect x={-far} y={-far} width={L.W + 2 * far} height={far + dado} fill={g("plaster")} />
      <rect x={-far} y={dado} width={L.W + 2 * far} height={floor - dado} fill="#22170f" />
      <rect x={-far} y={dado} width={L.W + 2 * far} height={floor - dado} fill={g("boards")} />
      <rect x={-far} y={dado - .05 * k} width={L.W + 2 * far} height={.06 * k} fill="#3a281a" />
      <rect x={-far} y={dado - .05 * k} width={L.W + 2 * far} height="1.2" fill="#9a7a56" opacity=".55" />
      <rect x={-far} y={dado + .01 * k} width={L.W + 2 * far} height="3" fill="#000" opacity=".4" />
      <rect x={-far} y={floor - .1 * k} width={L.W + 2 * far} height={.1 * k} fill="#120c07" />
      <rect x={-far} y={floor} width={L.W + 2 * far} height={far} fill="#16110d" />
      <rect x={-far} y={-far} width={L.W + 2 * far} height={2 * far} fill={g("spill")} />

      <Festoon {...L.festoon} W={L.W} />

      {/* Chalkboard on a cord from a nail (its title is HTML). */}
      {(() => {
        const b = L.chalk;
        return (
          <g>
            <path d={`M${b.x + b.w * .2} ${b.y + 3} L${b.x + b.w / 2} ${b.y - 20} L${b.x + b.w * .8} ${b.y + 3}`} stroke="#8d877a" strokeOpacity=".55" strokeWidth="1.2" fill="none" />
            <circle cx={b.x + b.w / 2} cy={b.y - 21} r="2.4" fill="#9a958a" />
            <rect x={b.x + 5} y={b.y + 8} width={b.w} height={b.h} rx="3" fill="#000" opacity=".42" />
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="3" fill="#4d3622" />
            <rect x={b.x} y={b.y} width={b.w} height="1.5" fill="#8a6a46" />
            <rect x={b.x + 9} y={b.y + 9} width={b.w - 18} height={b.h - 18} fill={g("slate")} />
            <path d={`M${b.x + b.w * .1} ${b.y + b.h * .78}q${b.w * .3} ${-b.h * .1} ${b.w * .55} 0`} stroke="#e8e6df" strokeOpacity=".06" strokeWidth={b.h * .12} fill="none" />
          </g>
        );
      })()}

      {L.decor.map((p) => <Frame key={p.film} p={p} film={wallFilms[p.film]} id={id} />)}
      {L.dartboard && <Dartboard {...L.dartboard} />}
      {L.scarf && <Scarf {...L.scarf} />}

      {/* The big screen, in front of the TVs' cables: white roller case, black top drop and border, matte fabric, weighted bar. */}
      <rect x={fab.x + .04 * k} y={fab.y + .05 * k} width={fab.w} height={fab.h} fill="#000" opacity=".35" />
      <Solid c={c} x={[-SCREEN.caseW / 2, SCREEN.caseW / 2]} y={[SCREEN.caseY, SCREEN.caseY + .085]} z={[BACK - .09, BACK]} front={g("case")} side="#6e6d68" under="#7c7b76" rx={.03} />
      <rect x={fab.x} y={fab.y} width={fab.w} height={fab.h} fill={g("fabric")} />
      <rect x={drop.x} y={drop.y} width={drop.w} height={drop.h} fill="#101010" />
      <rect x={edge.x} y={edge.y} width={edge.w} height={edge.h} fill="#0d0d0d" />
      <Solid c={c} x={[-SCREEN.fabricW / 2 - .02, SCREEN.fabricW / 2 + .02]} y={[hem - .04, hem + .01]} z={[BACK - .05, BACK - .01]} front="#262626" side="#111" top="#3a3a3a" rx={.01} />
    </svg>
  );
}

/* ---------- HTML placement in world units ---------- */
type Box = { x: number; y: number; w: number; h?: number };
const place = (a: Box, b: Box, extra: Record<string, string | number> = {}) => ({
  "--x": a.x.toFixed(2), "--y": a.y.toFixed(2), "--w": a.w.toFixed(2), "--xm": b.x.toFixed(2), "--ym": b.y.toFixed(2), "--wm": b.w.toFixed(2), ...extra,
} as CSSProperties);
const picture = (L: Layout) => flat(L.cam, IMAGE.X, IMAGE.Y0 + IMAGE.H / 2, BACK - .02, IMAGE.W, IMAGE.H);
const inside = (L: Layout, film: number): Box => {
  const p = L.decor.find((d) => d.film === film)!;
  return { x: p.x + BORDER[p.kind], y: p.y + BORDER[p.kind], w: p.w };
};
const slate = (L: Layout): Box => ({ x: L.chalk.x + 13, y: L.chalk.y + 13, w: L.chalk.w - 26, h: L.chalk.h - 26 });

export default function SportsBarScene() {
  const cw = slate(wide), ct = slate(tall);
  return (
    <section {...scene(3, bar.bar)}>
      <div className={`${s.stage} ${bar.stage}`}>
        <div className={bar.view}>
          <Room L={wide} id="wide" />
          <Room L={tall} id="tall" />
          <span className={bar.dim} aria-hidden="true" />

          <div className={`${bar.at} ${bar.projected}`} style={place(picture(wide), picture(tall))}>
            <Film {...budapest} label={budapest.alt} ambient sizes="(max-width: 700px) 85vw, 60vw" />
            <span className={bar.unlit} aria-hidden="true" />
          </div>
          {wallFilms.map((film, i) => (
            <div key={film.src} className={`${bar.at} ${bar.pic} ${KIND[i] === "tv" ? bar.tv : ""}`}
              style={place(inside(wide, i), inside(tall, i), { "--ar": `${film.width} / ${film.height}`, "--i": i })}>
              <Film {...film} label={film.alt} ambient ambientSrc={film.src.replace("/lifestyle/", "/lifestyle/loops/")} sizes="(max-width: 700px) 50vw, 22vw" />
              {KIND[i] === "tv" && <span className={bar.off} aria-hidden="true" />}
            </div>
          ))}

          <div className={`${bar.at} ${bar.chalk}`} style={place(cw, ct, { "--h": cw.h!.toFixed(2), "--hm": ct.h!.toFixed(2) })}>
            <Label index={3} kicker={"Budapest\u00a0· Paris\u00a0· Dolomites"} title="European Favourites" className={bar.chalkLabel} />
          </div>
        </div>
      </div>
    </section>
  );
}
