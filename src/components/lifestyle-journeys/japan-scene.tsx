import type { CSSProperties } from "react";
import Film from "./film";
import { Label, Photo, scene, type Clip, type Shot } from "./scene";
import s from "./journeys.module.css";
import ja from "./japan.module.css";

/*
 * 05 Japan: Shibuya Crossing at dusk, composed after the author's street-level reference (8 December 2026).
 * The city is drawn once as static SVG (shibuya-city.ts, served from /lifestyle/shibuya/): the broad glazed
 * building on the left (QFRONT) carries the four Japan photos on its landscape screen as a 2 × 2 wall; the side
 * street opens immediately to its right and runs to a far vanishing point; the rounded corner opposite, under
 * its 109 sign, carries the vlog on its tall screen, square to the viewer with the whole 9:16 frame showing. Crossings fill the foreground.
 * As the chapter scrolls, dusk turns to night (a crossfade of two drawings, opacity only).
 * Styles in japan.module.css; the scene's scroll vars come from journey-scroller.
 */

const japanFilm: Clip = { src: "/videos/lifestyle/japan.mp4", poster: "/videos/lifestyle/japan.jpg", width: 720, height: 1280, alt: "Vlog of 34 days in Japan" };
const japanStills: Shot[] = [
  { src: "/images/grid/photo2.webp", alt: "A lantern lighting up red foliage at dusk" },
  { src: "/images/grid/photo5.webp", alt: "Lights spilling from doorways onto a narrow street at night" },
  { src: "/images/grid/photo7.webp", alt: "Clouds over the rooftops of a hillside town" },
  { src: "/images/IMG_3726.webp", alt: "Snow lying in the fields below distant white-capped mountains" },
];

const city = (light: "dusk" | "night", frame: "wide" | "tall") => `url("/lifestyle/shibuya/${light}-${frame}.svg")`;
const drawings = {
  "--dusk-wide": city("dusk", "wide"), "--night-wide": city("night", "wide"),
  "--dusk-tall": city("dusk", "tall"), "--night-tall": city("night", "tall"),
} as CSSProperties;

export default function JapanScene() {
  return (
    <section {...scene(4, ja.japan)}>
      <div className={`${s.stage} ${ja.stage}`}>
        <div className={ja.view}>
          <div className={ja.world} style={drawings}>
            <span className={ja.dusk} aria-hidden="true" />
            <span className={ja.night} aria-hidden="true" />
            <div className={`${ja.at} ${ja.billboard}`}>
              <Film {...japanFilm} label={japanFilm.alt} ambient sizes="(max-width: 700px) 30vw, 28vh" />
            </div>
            <div className={`${ja.at} ${ja.screens}`} role="group" aria-label="Photos from Japan">
              {japanStills.map((shot) => (
                <Photo key={shot.src} {...shot} aspect="16 / 9" className={ja.screen} sizes="(max-width: 700px) 25vw, 16vh" />
              ))}
            </div>
            <Label index={4} kicker="Shibuya Crossing" title="2 months in Japan" className={ja.japanLabel} />
          </div>
        </div>
      </div>
    </section>
  );
}
