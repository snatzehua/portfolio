import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { media } from "@/content/media";
import { allChapters, chapterPosition } from "./chapters";
import s from "./journeys.module.css";

/* Shared parts for the Lifestyle chapters: scene frame props, chapter label and viewer photo (the chapter list is chapters.ts). */

export type Shot = { src: string; alt: string };
export type Clip = { src: string; poster: string; width: number; height: number; alt: string };

/** A photo the shared viewer can open; `aspect` crops it, otherwise it keeps its own ratio. */
export function Photo({ src, alt, className, sizes = "40vw", aspect, priority }: Shot & { className?: string; sizes?: string; aspect?: string; priority?: boolean }) {
  const size = media[src];
  return (
    <a className={`${s.photo} ${className ?? ""}`} data-essay-photo href={src} aria-label={`Enlarge: ${alt}`}>
      <span className={s.shot} style={{ aspectRatio: aspect ?? `${size.width} / ${size.height}` }}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} />
      </span>
    </a>
  );
}

/**
 * A chapter's heading: "01 / 03 · name" over its title, both from chapters.ts. The kicker is the chapter's name, the
 * same words as the corner tag and its menu (author decision, 9 December 2026). Shelved scenes still pass their own
 * `kicker` and `title`; drop both when restoring one, and set the chapter's name and title in chapters.ts instead.
 */
export function Label({ index, kicker, title, children, className }: { index: number; kicker?: string; title?: string; children?: ReactNode; className?: string }) {
  const { id, name, title: chapterTitle } = allChapters[index];
  const { number, total } = chapterPosition(id);
  return (
    <header className={`${s.label} ${className ?? ""}`}>
      <p className={s.kicker}>{number} / {total} · {kicker ?? name}</p>
      <h2 id={`${id}-title`}>{title ?? chapterTitle}</h2>
      {children}
    </header>
  );
}

/** Props for a chapter's <section>: id, scroll hooks, stacking and its accessible name. */
export const scene = (index: number, className: string) => ({
  id: allChapters[index].id,
  "data-scene": "",
  className: `${s.scene} ${className}`,
  style: { zIndex: index + 1 } as CSSProperties,
  "aria-labelledby": `${allChapters[index].id}-title`,
});

