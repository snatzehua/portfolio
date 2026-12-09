import s from "./bus-stop.module.css";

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
      <span className={s.sides} aria-hidden="true"><i /><i /></span>
      <span className={s.front} aria-hidden="true" />
      <span className={s.plates} aria-hidden="true"><i /><i /><i /><i /><i /></span>
      <span className={s.bench} aria-hidden="true"><i /><i /></span>
      <span className={s.roof} aria-hidden="true"><i className={s.canopy} /><i className={s.lip} /></span>
    </div>
  );
}
