import s from "./bus-stop.module.css";

/*
 * The roof's corrugation, drawn once in a 1000 × 100 box stretched over the canopy (preserveAspectRatio none, so the
 * ribs keep meeting the sheet's edges wherever the box lands). The canopy is a trapezium, its back edge IN units in
 * from each side (the canopy's --in, 2.4cqw + 1px, is about 2.35% of its width at every size the shelter is shown), so
 * each rib runs from its place on the back edge to its place on the front: the ribs converge towards the back, as the
 * sheet's ends do. Shares of a rib's pitch: the crest at 0, the valley at .5, the flank in shade from about .5 to .9.
 */
const RIBS = 72;
const IN = 23.5;
const front = (t: number) => (t * 1000) / RIBS;
const back = (t: number) => IN + (t * (1000 - 2 * IN)) / RIBS;
const n = (value: number) => +value.toFixed(2);
/** The strip between shares a and b of every rib's pitch (or of the ribs listed), from the back edge to the front. */
function strips(a: number, b: number, ribs: readonly number[] = Array.from({ length: RIBS }, (_, i) => i)) {
  return ribs.map((i) => `M${n(back(i + a))} 0L${n(back(i + b))} 0L${n(front(i + b))} 100L${n(front(i + a))} 100Z`).join("");
}
/** The sheet's front edge: up to each crest, down into each valley (amplitude in box units; one unit is about .3px). */
const CREST = 7;
const edge = Array.from({ length: RIBS + 1 }, (_, i) => {
  const crest = front(i), from = front(i - .5), to = front(i + .5), pull = (crest - from) * .45;
  return `M${n(from)} 100C${n(from + pull)} 100 ${n(crest - pull)} ${100 - CREST} ${n(crest)} ${100 - CREST}C${n(crest + pull)} ${100 - CREST} ${n(to - pull)} 100 ${n(to)} 100`;
});
const roof = {
  lit: strips(-.04, .1),
  soft: strips(.1, .26),
  shade: strips(.5, .92),
  deep: strips(.62, .82),
  grime: strips(.42, .6, [5, 6, 14, 22, 23, 31, 39, 47, 52, 53, 60, 67]),
  voids: edge.map((d) => `${d}Z`).join(""),
  cut: edge.join(""),
};

function Corrugation() {
  return (
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {/* Translucent sheet: the ribs read clearly at the front and haze over towards the far back edge. */}
        <linearGradient id="bus-roof-haze" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity=".5" />
        </linearGradient>
        <mask id="bus-roof-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="100">
          <rect width="1000" height="100" fill="url(#bus-roof-haze)" />
        </mask>
        {/* Grime washed down the valleys, heaviest where the water runs off the front. */}
        <linearGradient id="bus-roof-grime" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#6b5d46" stopOpacity=".3" />
          <stop offset=".7" stopColor="#6b5d46" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g mask="url(#bus-roof-fade)">
        <path d={roof.shade} fill="#2e352c" fillOpacity=".13" />
        <path d={roof.deep} fill="#2e352c" fillOpacity=".07" />
        <path d={roof.grime} fill="url(#bus-roof-grime)" />
        <path d={roof.soft} fill="#fff" fillOpacity=".3" />
        <path d={roof.lit} fill="#fff" fillOpacity=".78" />
      </g>
      {/* The open ends under the crests, then the sheet's cut edge catching the light. */}
      <path d={roof.voids} fill="#303537" fillOpacity=".8" />
      <path d={roof.cut} fill="none" stroke="#f5f7f2" strokeOpacity=".75" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/*
 * A bus shelter for the Camino chapter (author's choice, 7 December 2026), after the author's photograph of the one
 * they sheltered in at Abegondo on 6 June 2026: two ribbed polycarbonate panels in a steel frame, illegible paper
 * notices, a timber bench and the roof over it (its left third and the ad display were removed, author requests,
 * 7 December 2026). The scene lays the map and the credential over it. It fills its positioning wrapper. Decorative
 * and without text.
 */

export default function BusStop({ className }: { className?: string }) {
  return (
    <div className={`${s.stop} ${className ?? ""}`} aria-hidden="true">
      <span className={s.glass} aria-hidden="true" />
      <span className={s.notices} aria-hidden="true">
        <i className={s.residue} /><i className={s.poster} /><i className={`${s.event} ${s.corners}`} /><i className={`${s.note} ${s.corners}`} />
        <i className={s.timetable} /><i className={s.notice2} /><i className={`${s.flyer} ${s.taped}`} />
      </span>
      {/* Rear posts first, so the side walls' plastic lies over the parts of them it covers. */}
      <span className={s.posts} aria-hidden="true" />
      <span className={s.sides} aria-hidden="true"><i><b /></i><i><b /></i></span>
      <span className={s.front} aria-hidden="true" />
      <span className={s.plates} aria-hidden="true"><i /><i /><i /><i /><i /></span>
      <span className={s.bench} aria-hidden="true"><i /><i /></span>
      <span className={s.roof} aria-hidden="true"><i className={s.canopy}><Corrugation /></i><i className={s.lip} /></span>
    </div>
  );
}
