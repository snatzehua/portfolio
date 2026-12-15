"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import s from "./journeys.module.css";

export type Chapter = { id: string; name: string };
/** A chapter's place among those on the page, zero-padded: chapterPosition() in scene.tsx. */
export type ChapterPosition = { number: string; total: string };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/*
 * Each [data-scene] is a tall section whose stage sticks to the viewport; the next scene overlaps the
 * last screen of the previous one, so it slides up over it like a dealt card. Scroll sets two variables
 * per scene, --p (its own choreography) and --leave (being covered), and marks the scene in view
 * [data-active] (its films loop only then: film.tsx). Each frame reads every box before writing, and writes
 * only values that changed, so it lays out once and restyles only the scenes that are moving.
 * With reduced motion nothing is set and the CSS defaults show every scene in its finished state.
 */
export default function JourneyScroller({ chapters, children }: { chapters: (Chapter & ChapterPosition)[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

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
      const box = element.getBoundingClientRect();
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
      // The tag appears once the first chapter fills the screen, so it never sits over the site header or its Menu button.
      const shown = box.top < 1 && box.bottom > height * .5;
      setVisible(shown);
      if (!shown) setOpen(false);
      if (next !== current) {
        current = next;
        setActive(next);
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

  const chapter = chapters[active];
  // Hidden, the tag is inert (out of the tab order and the accessibility tree); Escape closes its menu and returns focus.
  return (
    <div ref={root} className={s.journeys}>
      <nav className={s.tag} data-visible={visible || undefined} inert={!visible} aria-label="Lifestyle chapters"
        onKeyDown={(event) => { if (event.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); } }}>
        <button ref={toggle} type="button" className={s.tagButton} aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
          <span key={active} className={s.tagBody}>
            <span className={s.tagCount}>{chapter?.number} / {chapter?.total}</span>
            <span className={s.tagName}>{chapter?.name}</span>
          </span>
        </button>
        <ol id={listId} className={s.tagList} hidden={!open}>
          {chapters.map((item, index) => (
            <li key={item.id}><a href={`#${item.id}`} aria-current={index === active ? "location" : undefined} onClick={() => setOpen(false)}>
              <span>{item.number}</span>{item.name}
            </a></li>
          ))}
        </ol>
      </nav>
      {children}
    </div>
  );
}
