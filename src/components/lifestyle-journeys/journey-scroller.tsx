"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import s from "./journeys.module.css";

export type Chapter = { id: string; name: string };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/*
 * Each [data-scene] is a tall section whose stage sticks to the viewport; the next scene overlaps the
 * last screen of the previous one, so it slides up over it like a dealt card. Scroll sets two variables
 * per scene, --p (its own choreography) and --leave (being covered), and marks the scene in view
 * [data-active] (its films loop only then: film.tsx). Each frame reads every box before writing, and writes
 * only values that changed, so it lays out once and restyles only the scenes that are moving.
 * With reduced motion nothing is set and the CSS defaults show every scene in its finished state.
 */
export default function JourneyScroller({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const found = root.current;
    if (!found) return;
    const element: HTMLDivElement = found;
    const scenes = Array.from(element.querySelectorAll<HTMLElement>("[data-scene]"));
    const written = scenes.map(() => new Map<string, string>());
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let current = -1;

    function write(index: number, name: string, value: string | null) {
      if ((written[index].get(name) ?? null) === value) return;
      if (value === null) {
        scenes[index].style.removeProperty(name);
        written[index].delete(name);
      } else {
        scenes[index].style.setProperty(name, value);
        written[index].set(name, value);
      }
    }

    function update() {
      frame = 0;
      const height = window.innerHeight;
      const boxes = scenes.map((scene) => scene.getBoundingClientRect());
      let next = 0;
      boxes.forEach(({ top }, index) => { if (top <= height * .5) next = index; });
      boxes.forEach(({ top, height: tall }, index) => {
        if (motion.matches) {
          write(index, "--p", null);
          write(index, "--leave", null);
          return;
        }
        const last = index === scenes.length - 1;
        const alone = Math.max(1, tall - (last ? 1 : 2) * height);
        write(index, "--p", clamp(-top / alone).toFixed(4));
        write(index, "--leave", last ? "0" : clamp((-top - alone) / height).toFixed(4));
      });
      if (next !== current) {
        current = next;
        scenes.forEach((scene, index) => scene.toggleAttribute("data-active", index === next));
      }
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

  // The chapter tag (count, name and a jump menu, top right) was removed at the author's request on 21 December 2026.
  return (
    <div ref={root} className={s.journeys}>
      {children}
    </div>
  );
}
