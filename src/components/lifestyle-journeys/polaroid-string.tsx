"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import s from "./journeys.module.css";

/* The camera roll as a long string of polaroids that drops into place when the section comes into view. */
export default function PolaroidString({ children }: { children: ReactNode[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [dropped, setDropped] = useState(false);

  useEffect(() => {
    const element = track.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setArmed(true);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setDropped(true); observer.disconnect(); }
    }, { threshold: .35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={s.rollScroller} tabIndex={0} role="region" aria-label="Camera roll, scrolls sideways">
      <div ref={track} className={s.rollTrack} data-armed={armed || undefined} data-dropped={dropped || undefined}>
        {children.map((child, index) => (
          <div key={index} className={s.rollItem} style={{ "--i": index, "--r": `${[-3, 2, -1.5, 3, -2.5, 1.5][index % 6]}deg` } as CSSProperties}>{child}</div>
        ))}
      </div>
    </div>
  );
}
