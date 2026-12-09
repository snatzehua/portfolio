import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { media } from "@/content/media";
import type { Chapter } from "./journey-scroller";
import s from "./journeys.module.css";

/* Shared parts for the Lifestyle chapters: the chapter list, scene frame props, chapter label and viewer photo. */

export type Shot = { src: string; alt: string };
export type Clip = { src: string; poster: string; width: number; height: number; alt: string };

/* Every chapter, by the index its scene passes to scene() and Label. */
const allChapters: Chapter[] = [
  { id: "norway", name: "Norway" },
  { id: "spain", name: "Spain, on foot" },
  { id: "amsterdam-rome", name: "Amsterdam → Rome" },
  { id: "europe", name: "European favourites" },
  { id: "japan", name: "Japan" },
  { id: "forge", name: "At the forge" },
];
/* Off the page for now (author request, 9 December 2026), with the camera roll: their scenes stay on disk
   (sports-bar-scene.tsx, europe-scene.tsx, japan-scene.tsx, platform-scene.tsx, forge-scene.tsx, camera-roll.tsx). */
const shelved = new Set(["europe", "japan", "forge"]);

/** The chapters on the page, in order; the count in each label and in the chapter menu. */
export const chapters: Chapter[] = allChapters.filter((chapter) => !shelved.has(chapter.id));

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

export function Label({ index, kicker, title, children, className }: { index: number; kicker: string; title: string; children?: ReactNode; className?: string }) {
  return (
    <header className={`${s.label} ${className ?? ""}`}>
      <p className={s.kicker}>{String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")} · {kicker}</p>
      <h2 id={`${allChapters[index].id}-title`}>{title}</h2>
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

