"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import s from "./journeys.module.css";

/* A dealt postcard: the photo on the front, a handwritten note, stamp and postmark on the back. */
export default function Postcard({ front, note, place, portrait, style }: { front: ReactNode; note: string; place: string; portrait?: boolean; style: CSSProperties }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={s.card} style={style} data-flipped={flipped || undefined} data-portrait={portrait || undefined}>
      <div className={s.cardInner}>
        <div className={`${s.cardFace} ${s.cardFront}`} inert={flipped}>{front}</div>
        <div className={`${s.cardFace} ${s.cardBack}`} aria-hidden={!flipped}>
          <p className={s.cardNote}>{note}</p>
          <div className={s.cardAddress}>
            <span className={s.stamp} aria-hidden="true" />
            <span className={s.postmark} aria-hidden="true"><span>{place}</span></span>
            <span className={s.addressLine} /><span className={s.addressLine} /><span className={s.addressLine} />
          </div>
        </div>
      </div>
      <button type="button" className={s.cardFlip} aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>
        {flipped ? "Front" : "Turn over"} <span aria-hidden="true">↻</span>
      </button>
    </div>
  );
}
