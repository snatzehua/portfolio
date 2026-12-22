import type { Chapter } from "./journey-scroller";

/*
 * The Lifestyle chapters as data (no styles), read by the page (scene.tsx). Names and titles are the author's; scene() and Label take a chapter by its index here.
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
   (sports-bar-scene.tsx, europe-scene.tsx, platform-scene.tsx, forge-scene.tsx, camera-roll.tsx). Japan came back on
   21 December 2026 as the map (japan-map-scene.tsx); its Shibuya scene (japan-scene.tsx) stays on disk. */
const shelved = new Set(["europe", "forge"]);

export const liveChapters = allChapters.filter((chapter) => !shelved.has(chapter.id));

/* Chapter headings carry no count since 21 December 2026 (author request), so shelving or restoring one renumbers
   nothing. */

