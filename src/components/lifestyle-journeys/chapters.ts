import type { Chapter, ChapterPosition } from "./journey-scroller";

/*
 * The Lifestyle chapters as data (no styles), read by the page (scene.tsx, journeys.tsx). Names and titles are the author's; scene() and Label take a chapter by its index here.
 */
export const allChapters: (Chapter & { title: string })[] = [
  { id: "norway", name: "Norway", title: "Exploits in Norway" },
  { id: "spain", name: "Spain, on foot", title: "Best Idea" },
  { id: "amsterdam-rome", name: "Amsterdam → Milan → Rome", title: "Worst Idea" },
  { id: "europe", name: "European favourites", title: "European Favourites" },
  { id: "japan", name: "Japan", title: "2 months in Japan" },
  { id: "forge", name: "At the forge", title: "At the forge" },
];
/* Off the page for now (author request, 9 December 2026), with the camera roll: their scenes stay on disk
   (sports-bar-scene.tsx, europe-scene.tsx, japan-scene.tsx, platform-scene.tsx, forge-scene.tsx, camera-roll.tsx). */
const shelved = new Set(["europe", "japan", "forge"]);

const live = allChapters.filter((chapter) => !shelved.has(chapter.id));

/**
 * A chapter's place among those on the page, zero-padded ("01" of "03"). Its heading and the corner tag both count with
 * it, so restoring or shelving a chapter renumbers them together.
 */
export function chapterPosition(id: string): ChapterPosition {
  const pad = (n: number) => String(n).padStart(2, "0");
  return { number: pad(live.findIndex((chapter) => chapter.id === id) + 1), total: pad(live.length) };
}

/** The chapters on the page, in order, each with its place: the corner tag and its menu, and the homepage list. */
export const chapters = live.map((chapter) => ({ ...chapter, ...chapterPosition(chapter.id) }));
