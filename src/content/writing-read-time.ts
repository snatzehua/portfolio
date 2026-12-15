import type { WritingEntry } from "./types";

/** Reading speed behind the estimate: word count / 250, rounded up to whole minutes (author's choice, 9 December 2026). */
export const wordsPerMinute = 250;

/**
 * The words a reader reads: the opening paragraph, the section headings shown on the page, the paragraphs and the
 * figure and formula captions. An inline formula ($…$, as RichText renders it) counts as one word; display formulas,
 * alt text and link addresses are not counted (a link counts its words only).
 */
export function writingWordCount(entry: Pick<WritingEntry, "body" | "sections">): number {
  const texts = [entry.body];
  for (const section of entry.sections) {
    if (!section.hideTitle) texts.push(section.title);
    for (const block of section.blocks) {
      if (block.type === "text") texts.push(block.content);
      else if ((block.type === "image" || block.type === "latex") && block.caption) texts.push(block.caption);
    }
  }
  return texts.reduce((total, text) => total + text
    .replace(/\$[^$]+\$/g, " formula ")
    .replace(/\[([^\]]*)\]\([^)\s]*\)/g, "$1")
    .split(/\s+/)
    .filter(word => /[\p{L}\p{N}]/u.test(word))
    .length, 0);
}

/** Whole minutes, rounded up; never under one. */
export function readMinutes(entry: Pick<WritingEntry, "body" | "sections">): number {
  return Math.max(1, Math.ceil(writingWordCount(entry) / wordsPerMinute));
}

export function readTimeLabel(entry: Pick<WritingEntry, "body" | "sections">): string {
  return `${readMinutes(entry)} min read`;
}
