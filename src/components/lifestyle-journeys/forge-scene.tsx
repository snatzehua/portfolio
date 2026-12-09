import type { CSSProperties } from "react";
import { Label, Photo, scene, type Shot } from "./scene";
import s from "./journeys.module.css";

/*
 * 06 The forge: prints drop onto a wire against a soot wall, lit from below by the fire. Off the page for now (author
 * request, 9 December 2026); kept here, as it was, to put back in journeys.tsx. Styles: the forge rules in journeys.module.css.
 */

const forgePrints: (Shot & { framed?: boolean })[] = [
  { src: "/images/blacksmith1-polaroid.png", alt: "An instant print from the blacksmithing workshop" },
  { src: "/images/lifestyle/plate-armour.webp", alt: "A suit of plate armour lit against a dark backdrop", framed: true },
  { src: "/images/blacksmith2-polaroid.png", alt: "A finished blade from the workshop" },
];

export default function ForgeScene() {
  return (
    <section {...scene(5, s.forge)}>
      <div className={s.stage}>
        <div className={s.embers} aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => (
            <span key={index} style={{ "--x": `${(index * 37) % 100}%`, "--dur": `${5 + (index % 5)}s`, "--delay": `${-(index * .9) % 7}s`, "--drift": `${(index % 2 ? 1 : -1) * (10 + (index * 13) % 40)}px` } as CSSProperties} />
          ))}
        </div>
        <svg className={s.wire} viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 20 Q500 120 1010 20" /></svg>
        <div className={s.prints}>
          {forgePrints.map((print, index) => (
            <div key={print.src} className={s.hang} style={{ "--at": index * .14, "--swing": `${[-13, 9, -10][index]}deg`, "--sag": `${[30, 52, 30][index]}px` } as CSSProperties}>
              <Photo {...print} aspect={print.framed ? "1" : undefined} sizes="(max-width: 700px) 30vw, 280px" className={print.framed ? s.framed : undefined} />
            </div>
          ))}
        </div>
        <span className={s.anvil} aria-hidden="true" />
        <Label index={5} kicker="The workshop" title="At the forge" className={s.forgeLabel} />
      </div>
    </section>
  );
}
