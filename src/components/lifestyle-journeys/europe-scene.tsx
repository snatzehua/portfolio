import type { CSSProperties } from "react";
import Film from "./film";
import { Label, scene, type Clip } from "./scene";
import s from "./journeys.module.css";
import eu from "./europe.module.css";

/*
 * 04 European favourites. A salon wall of the author's films, all in view at once with no sideways movement (author
 * request, 5 December 2026). No wall labels; the places are in the kicker.
 *
 * The Budapest film, "On Life & Living", is the anchor (author request, 7 December 2026): it takes over half the
 * framed area (about 56% on wide screens, 59% on phones), looping muted only while the chapter is active (Film's
 * ambient rules). The other eight hang loosely round it in small, staggered frames with narrow, uneven gaps. Every
 * piece has the same natural wood frame and white mat, both scaled with the frame (europe.module.css), and opens
 * the Watch dialog when clicked.
 */

const budapestFilm: Clip = {
  src: "/videos/lifestyle/budapest.mp4",
  poster: "/videos/lifestyle/budapest.jpg",
  width: 1280,
  height: 720,
  alt: "On Life & Living: a solo week in Budapest",
};

function galleryClip(name: string, alt: string, portrait = false): Clip {
  return {
    src: `/videos/lifestyle/${name}.mp4`, poster: `/videos/lifestyle/${name}.jpg`,
    width: portrait ? 720 : 1280, height: portrait ? 1280 : 720, alt,
  };
}

/*
 * Hand-hung positions: [x, y, outer width] in free units (the cluster is normalised to its own bounds). `wide` is
 * the space beside the title; `tall` the space below it on phones. A frame's outer height is its width times
 * (k / ratio + 1 - k), k being the share of the width the picture takes inside the frame and mat (see the CSS --rim).
 */
const pieces: { clip: Clip; wide: number[]; tall: number[] }[] = [
  { clip: budapestFilm, wide: [28, 27, 74], tall: [7, 31, 86] },
  { clip: galleryClip("sunsets-in-paris", "A couple beside the water at sunset in Paris"), wide: [34, 8, 26], tall: [2, 6, 28] },
  { clip: galleryClip("paris-burns", "Red flares lighting a Paris crowd after dark"), wide: [62.5, 10.5, 21], tall: [54, 8, 26] },
  { clip: galleryClip("dolomites", "Evening light over the Dolomites"), wide: [13, 76, 24], tall: [20, 91, 27] },
  { clip: galleryClip("flags", "Flags strung across a narrow street", true), wide: [104, 5, 13], tall: [34, 0, 16] },
  { clip: galleryClip("sample_2", "Sunlight between buildings on a city street", true), wide: [104.5, 30, 14], tall: [84, 2, 15] },
  { clip: galleryClip("sample_3", "A gilded church interior", true), wide: [11.5, 36, 15], tall: [1, 88, 15] },
  { clip: galleryClip("sample1", "A passenger looking out across the water"), wide: [39.5, 76.5, 25], tall: [51, 88.5, 25] },
  { clip: galleryClip("short-1-1", "Bridges over a river at sunset"), wide: [67, 75.5, 22], tall: [79, 93, 20] },
];

const k = .86;
const ratios = pieces.map(({ clip }) => clip.width / clip.height);

function place(key: "wide" | "tall") {
  const boxes = pieces.map((piece, i) => {
    const [x, y, w] = piece[key];
    return { x, y, w, h: w * (k / ratios[i] + 1 - k) };
  });
  const left = Math.min(...boxes.map((b) => b.x)), top = Math.min(...boxes.map((b) => b.y));
  const W = Math.max(...boxes.map((b) => b.x + b.w)) - left, H = Math.max(...boxes.map((b) => b.y + b.h)) - top;
  return { ar: W / H, slots: boxes.map((b) => ({ x: (b.x - left) / W, y: (b.y - top) / H, w: b.w / W })) };
}

const wide = place("wide");
const tall = place("tall");

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

export default function EuropeScene() {
  return (
    <section {...scene(3, eu.europe)}>
      <div className={`${s.stage} ${eu.stage}`}>
        <div className={eu.floor} aria-hidden="true" />
        <Label index={3} kicker="Budapest · Paris · Dolomites" title="European Favourites" className={eu.title} />
        <div className={eu.area}>
          <div className={eu.wall} style={{ "--ar": wide.ar.toFixed(4), "--arm": tall.ar.toFixed(4) } as CSSProperties}>
            {pieces.map(({ clip }, i) => {
              const anchor = i === 0;
              const vars = {
                "--l": pct(wide.slots[i].x), "--t": pct(wide.slots[i].y), "--w": wide.slots[i].w.toFixed(4),
                "--lm": pct(tall.slots[i].x), "--tm": pct(tall.slots[i].y), "--wm": tall.slots[i].w.toFixed(4),
                "--px": clip.width,
              } as CSSProperties;
              return (
                <figure key={clip.src} className={eu.piece} style={vars}>
                  <div className={eu.mat}>
                    <div className={`${eu.photo} ${eu.screen}`} style={{ aspectRatio: `${clip.width} / ${clip.height}` }}>
                      <Film {...clip} label={clip.alt} ambient={anchor}
                        sizes={anchor ? "(max-width: 700px) 90vw, 45vw" : "(max-width: 700px) 30vw, 15vw"} />
                    </div>
                  </div>
                </figure>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
