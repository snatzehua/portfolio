import type { CSSProperties } from "react";
import n from "./noren.module.css";

/*
 * A split indigo noren hung in a cedar doorway. Each of the four panels is cut into vertical strips that
 * share one dyed artwork (a ring across the centre split and two lines above the hem). Scroll gathers the
 * fabric towards the jambs: each strip narrows (scaleX, so its slice of the motif is foreshortened like
 * a real pleat) and slides towards its jamb by the width its neighbours have lost; the strips nearest a
 * jamb bunch first. Only transforms change, so the gather runs on the compositor. Decorative only.
 */
const PANELS = 4;
const STRIPS = 5;
const GAP = 0.6; // cqw between panels
const STRIP = (100 - GAP * (PANELS - 1)) / (PANELS * STRIPS);
const SIDE = (PANELS * STRIPS) / 2; // strips per side
const DEPTH = 0.8; // how far a fully gathered strip narrows

// How gathered strip k (counted from its jamb) is: the strips nearest the jamb bunch first.
const gather = (k: number) => `clamp(0, var(--a, 1) * 1.8 - ${((k / (SIDE - 1)) * .8).toFixed(3)}, 1)`;

function strip(panel: number, index: number) {
  const left = panel < PANELS / 2;
  const k = left ? panel * STRIPS + index : (PANELS - 1 - panel) * STRIPS + (STRIPS - 1 - index);
  // The width lost by the k strips nearer the jamb (a sum of at most nine clamps; ten strips a side).
  const lost = k === 0 ? "0" : `calc((${Array.from({ length: k }, (_, j) => gather(j)).join(" + ")}) * ${(DEPTH * STRIP).toFixed(4)})`;
  return {
    "--x0": (panel * (STRIPS * STRIP + GAP) + index * STRIP).toFixed(4),
    "--w": STRIP.toFixed(4),
    "--g": gather(k),
    "--lost": lost,
  } as CSSProperties;
}

export default function Noren({ className }: { className?: string }) {
  return (
    <div className={`${n.noren} ${className ?? ""}`} aria-hidden="true">
      <span className={n.lintel} />
      <span className={`${n.jamb} ${n.jambLeft}`} />
      <span className={`${n.jamb} ${n.jambRight}`} />
      <div className={n.hang}>
        <span className={n.rod} />
        {[0, 1].map((side) => (
          <span key={side} className={n.side} data-side={side ? "right" : "left"}>
            {[0, 1].map((p) => Array.from({ length: STRIPS }, (_, index) => {
              const panel = side * 2 + p;
              return <span key={`${panel}-${index}`} className={n.strip} data-face={index % 2 ? "shade" : "lit"} data-edge={index === 0 ? "start" : index === STRIPS - 1 ? "end" : undefined} style={strip(panel, index)} />;
            }))}
          </span>
        ))}
      </div>
    </div>
  );
}
