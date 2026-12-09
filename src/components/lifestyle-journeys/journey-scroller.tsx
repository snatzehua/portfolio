"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import s from "./journeys.module.css";

export type Chapter = { id: string; name: string };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/*
 * Each [data-scene] is a tall section whose stage sticks to the viewport; the next scene overlaps the
 * last screen of the previous one, so it slides up over it like a dealt card. Scroll sets three
 * variables per scene: --enter (sliding in), --p (its own choreography) and --leave (being covered).
 * With reduced motion nothing is set and the CSS defaults show every scene in its finished state.
 */
export default function JourneyScroller({ chapters, children }: { chapters: Chapter[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const found = root.current;
    if (!found) return;
    const element: HTMLDivElement = found;
    const scenes = Array.from(element.querySelectorAll<HTMLElement>("[data-scene]"));
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let current = -1;

    function syncFilms() {
      scenes.forEach((scene, index) => scene.querySelectorAll<HTMLVideoElement>("video[data-ambient]").forEach((video) => {
        if (index === current && !motion.matches) { if (video.paused) video.play().catch(() => {}); }
        else if (!video.paused) video.pause();
      }));
    }

    function update() {
      frame = 0;
      const height = window.innerHeight;
      let next = 0;
      scenes.forEach((scene, index) => {
        const box = scene.getBoundingClientRect();
        if (box.top <= height * .5) next = index;
        if (motion.matches) {
          for (const name of ["--p", "--enter", "--leave"]) scene.style.removeProperty(name);
          return;
        }
        const last = index === scenes.length - 1;
        const alone = Math.max(1, box.height - (last ? 1 : 2) * height);
        const scrolled = -box.top;
        scene.style.setProperty("--enter", clamp(1 - box.top / height).toFixed(4));
        scene.style.setProperty("--p", clamp(scrolled / alone).toFixed(4));
        scene.style.setProperty("--leave", last ? "0" : clamp((scrolled - alone) / height).toFixed(4));
      });
      const box = element.getBoundingClientRect();
      setVisible(box.top < height * .5 && box.bottom > height * .5);
      if (next !== current) {
        current = next;
        setActive(next);
        scenes.forEach((scene, index) => scene.toggleAttribute("data-active", index === next));
      }
      syncFilms();
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  const chapter = chapters[active];
  return (
    <div ref={root} className={s.journeys}>
      <nav className={s.tag} data-visible={visible || undefined} aria-label="Lifestyle chapters">
        <button type="button" className={s.tagButton} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span key={active} className={s.tagBody}>
            <span className={s.tagCount}>{String(active + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}</span>
            <span className={s.tagName}>{chapter?.name}</span>
          </span>
        </button>
        {open && (
          <ol className={s.tagList}>
            {chapters.map((item, index) => (
              <li key={item.id}><a href={`#${item.id}`} aria-current={index === active ? "location" : undefined} onClick={() => setOpen(false)}>
                <span>{String(index + 1).padStart(2, "0")}</span>{item.name}
              </a></li>
            ))}
          </ol>
        )}
      </nav>
      {children}
    </div>
  );
}
