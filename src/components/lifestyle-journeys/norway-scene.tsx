import type { CSSProperties } from "react";
import Image from "next/image";
import AFrame from "./a-frame";
import Film from "./film";
import GableWindow from "./gable-window";
import VlogCamera from "./vlog-camera";
import { Label, Photo, scene, type Clip, type Shot } from "./scene";
import s from "./journeys.module.css";
import no from "./norway.module.css";

/*
 * 01 Norway, inside the A-frame cabin (author's direction, 7 December 2026), drawn after a frame of the author's own clip in
 * the timber cabin they stayed in at Svolvær: pine walls and the tall gable window with its wooden mullions (the clip's
 * grey curtains were left out at the author's request, 7 December 2026). It is night. Through the window the view pans slowly as you scroll and crossfades between the three aurora
 * photos (red, then green, then pink). As the chapter arrives a cutting shows flat near the top: the author's screenshot
 * of the CNN report on the January 2026 solar radiation storm, used as is (author's choice), lit as the page and linking
 * to the article; it fades out quickly once the chapter settles (author request, 7 December 2026). At the end a
 * camera rises into view, held upright, playing the author's film “Gino's Arctic Adventure” on its screen (author
 * request, 7 December 2026).
 * No text is invented. Styles and phases: norway.module.css.
 */

const film: Clip = {
  src: "/videos/lifestyle/lofoten.mp4",
  poster: "/videos/lifestyle/lofoten.jpg",
  width: 720,
  height: 1280,
  alt: "Gino's Arctic Adventure: climbing snow-capped mountains in Lofoten",
};

const views: Shot[] = [
  { src: "/images/lifestyle/aurora-red.webp", alt: "Red aurora above a snowy mountain range" },
  { src: "/images/lifestyle/aurora-green.webp", alt: "Green aurora curling over snow-covered trees" },
  { src: "/images/lifestyle/aurora-pink.webp", alt: "Pink and green northern lights above a mountain valley" },
];

const article = {
  href: "https://edition.cnn.com/2026/01/19/science/largest-solar-radiation-storm-auroras",
  headline: "Sun releases the largest solar radiation storm ‘in over 20 years,’ forecasters say",
};

/*
 * The gable wall's boarding, drawn once as gradients: horizontal tongue-and-groove pine of varied widths and tones, in --u
 * (a hundredth of the window's width), repeating every 41.6u. At each joint the board above shows a faint lit lower arris,
 * then the dark V-groove, then the shaded chamfer of the board below. A few knots sit at board centres beside the window.
 */
const boards: [number, string][] = [
  [2.6, "#412a16"], [3.1, "#3a2512"], [2.4, "#46301a"], [2.9, "#3d2814"], [3.3, "#36220f"], [2.5, "#432c17"], [2.8, "#3b2613"],
  [3.0, "#48311b"], [2.3, "#3e2915"], [2.7, "#38230f"], [3.2, "#442e18"], [2.6, "#3c2714"], [2.4, "#47301a"], [3.0, "#3a2511"],
  [2.8, "#402a15"],
];
const u = (v: number, px = 0) => `calc(var(--u) * ${+v.toFixed(2)}${px ? ` ${px < 0 ? "-" : "+"} ${Math.abs(px)}px` : ""})`;
const boardTops = boards.reduce<number[]>((tops, _, i) => [...tops, i ? tops[i - 1] + boards[i - 1][0] : 0], []);
const boardPeriod = boardTops[boards.length - 1] + boards[boards.length - 1][0];
const boarding = `repeating-linear-gradient(180deg, ${boards.flatMap(([w, tone], i) => {
  const t = boardTops[i];
  return [`#000000a6 ${u(t)}`, `#000000a6 ${u(t, 1)}`, `#00000059 ${u(t, 1)}`, `${tone} ${u(t + .35)}`, `${tone} ${u(t + w, -1)}`, `#5e4227 ${u(t + w, -1)}`, `#5e4227 ${u(t + w)}`];
}).join(", ")})`;
// Knots: [distance from the window's centre line, in u; board number counted down from the top of the wall].
const knots = ([[-57, 20], [-68, 27], [-79, 18], [59, 23], [71, 30], [55, 32], [88, 25]] as const).map(([x, n]) => {
  const y = Math.floor(n / boards.length) * boardPeriod + boardTops[n % boards.length] + boards[n % boards.length][0] / 2;
  return `radial-gradient(${u(1.15)} ${u(.5)} at calc(50% + ${u(x)}) ${u(y)}, #1f1007b3 0 22%, #2e1a0b73 42%, #6b4a2a2e 68%, #0000)`;
});
const wallStyle = { "--boarding": boarding, "--knots": knots.join(", ") } as CSSProperties;

/*
 * The floorboards: equal widths running to the vanishing point. A joint at x along the floor line (x in u from the window's
 * centre line) sits at the angle atan2(x, fd) at the vanishing point, so equal widths on the floor line stay equal on every
 * line parallel to it, which a repeating (equal-angle) gradient cannot do. Joints are drawn as a short darkening at each
 * board's right edge; each board takes a slight tone from a short irregular cycle. 60 boards a side covers ultrawide screens.
 */
const floorBoard = 3; // a board's width in u
const floorSides = 60;
const floorTones = ["transparent", "#0000001f", "#ffffff08", "#00000033", "#0000000f", "#ffffff05", "#00000026"];
const floorSpan = floorBoard * floorSides;
const fa = (x: number) => `calc(var(--fr) + atan2(calc(var(--u) * ${+x.toFixed(2)}), var(--fd)))`;
const floorEdges = (board: (k: number) => string, joint: string, soft: string) =>
  `conic-gradient(from calc(180deg - var(--fr)) at 50% calc(var(--vy) - var(--fy)), ${Array.from({ length: floorSides * 2 }, (_, i) => {
    const x0 = i * floorBoard - floorSpan;
    const x1 = x0 + floorBoard;
    const tone = board(i);
    return `${tone} ${fa(x0)}, ${tone} ${fa(x1 - .18)}, ${soft} ${fa(x1 - .06)}, ${joint} ${fa(x1)}`;
  }).join(", ")})`;
const floorStyle = {
  "--fr": `atan2(calc(var(--u) * ${floorSpan}), var(--fd))`,
  "--floorboards": floorEdges((i) => floorTones[(i * 3 + (i >> 2)) % floorTones.length], "#00000099", "#00000099"),
  "--floor-joints": floorEdges(() => "#000", "#0005", "#0005"),
} as CSSProperties;

export default function NorwayScene() {
  return (
    <section {...scene(0, no.norway)}>
      <div className={`${s.stage} ${no.stage}`} style={floorStyle}>
        <div className={no.wall} style={wallStyle} aria-hidden="true" />
        <div className={no.floor} aria-hidden="true" />
        {/* The A-frame: the rafters round the gable, the tie beam behind the transom, and the roof's underside boarded back towards you. */}
        <AFrame className={no.aframe} />
        {/* The only light is the aurora's, through the window. */}
        <div className={no.shade} aria-hidden="true" />
        <div className={`${no.spill} ${no.spillR}`} aria-hidden="true" />
        <div className={`${no.spill} ${no.spillG}`} aria-hidden="true" />
        <div className={`${no.spill} ${no.spillP}`} aria-hidden="true" />
        <Label index={0} className={no.norwayLabel}>
          <p>Incredible luck to see the northern lights in their full range of colours, after a 10-hour flight delay to a military airport.</p>
        </Label>
        {/* The article cutting, shown flat near the top as the chapter arrives, then fading as it settles (author request, 7 December 2026). */}
        <a className={no.cutting} href={article.href} target="_blank" rel="noopener noreferrer" aria-label={`CNN: ${article.headline} (opens in a new tab)`}>
          <Image src="/images/lifestyle/aurora-article.webp" alt="" width={1600} height={1098} sizes="(max-width: 700px) 92vw, 440px" />
        </a>

        <div className={no.window}>
          <div className={no.view}>
            {views.map((view, i) => (
              <Photo key={view.src} {...view} aspect="auto" priority={i === 0} sizes="(max-width: 700px) 100vw, 50vw" className={no[`v${i}`]} />
            ))}
          </div>
          <GableWindow className={no.frame} />
          <span className={no.glass} aria-hidden="true" />
        </div>

        <div className={no.cameraSpot}>
          <VlogCamera><Film {...film} label={film.alt} ambient sizes="(max-width: 700px) 40vw, 26svh" /></VlogCamera>
        </div>
      </div>
    </section>
  );
}
