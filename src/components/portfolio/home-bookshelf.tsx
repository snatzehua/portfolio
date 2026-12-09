"use client";

import { useState } from "react";
import { bookshelfCategories, bookshelfCategoryLabels, bookshelfTypeLabels, formatDate, type BookshelfEntry, type BookshelfType } from "@/content/types";
import { bookshelfEmptyText } from "./bookshelf-row";

// A drawn shelf for the homepage, newest on the left. Each type is a different object: hardback books, paperback
// essays, clipped paper stacks, magazines, home-taped video cassettes, audio cassettes, ring-binder manuals and
// tied scrolls. Size and colour vary within a type from a hash of the URL, so an object keeps its look as the shelf
// grows. Everything on the shelf has been read. Items stand together by field (newest first within each), in one
// continuous row. Styling lives in writing-section.css (.shelf-item-*).
// A small palette built around the site's green, clay, charcoal and mustard. Dark tones carry light text (hardbacks,
// magazines); light tones carry charcoal text (paperbacks, cassettes). `accents` colour a detail: the paperback band,
// binder clip, video label or scroll ribbon.
const c = {
  green: "#244F3E", clay: "#B5653F", ink: "#272B28", mustard: "#D9B45A", oxblood: "#7A2E2A", navy: "#2F4A6B",
  teal: "#2E5E5B", plum: "#6E3A52", olive: "#5E6B3A", ochre: "#C9893A", steel: "#3F6E8C", rose: "#B9625E",
  sage: "#7FA08E", peach: "#D98C5F", lavender: "#9C8FC4", seafoam: "#8FBFB5", blush: "#D9A3A0",
} as const;

type Kind = { w: [number, number]; h: [number, number]; colours: string[]; accents?: string[]; source: boolean; noun: string };

const kinds: Record<BookshelfType, Kind> = {
  book: { w: [32, 46], h: [150, 178], colours: [c.green, c.ink, c.oxblood, c.navy, c.teal, c.plum, c.olive], source: true, noun: "Book" },
  essay: { w: [20, 28], h: [128, 148], colours: ["#E8DFC9", "#DCCFB2", "#EFE9DC", "#D9E2D6", "#EAD6CD", "#EFE3B8"], accents: [c.clay, c.green, c.navy, c.ochre, c.plum], source: true, noun: "Essay" },
  paper: { w: [16, 24], h: [160, 172], colours: ["#FBFAF6", "#F3F0E7", "#F4ECD6"], accents: [c.ink, c.ink, c.green, c.clay, c.navy], source: false, noun: "Paper" },
  article: { w: [12, 17], h: [148, 162], colours: [c.clay, c.ochre, c.steel, c.plum, c.teal, c.rose, c.green], source: false, noun: "Article" },
  video: { w: [26, 28], h: [134, 136], colours: ["#1F2321", "#22303D", "#26352E"], accents: ["#F4EFE2", "#F2E2A6", "#EBD3CB", "#D7E2E5"], source: false, noun: "Video" },
  podcast: { w: [17, 19], h: [108, 110], colours: [c.sage, c.peach, c.lavender, c.mustard, c.seafoam, c.blush], source: false, noun: "Podcast" },
  tool: { w: [40, 48], h: [150, 160], colours: [c.mustard, c.green, c.clay, c.navy, c.teal, c.oxblood], source: false, noun: "Tool" },
  other: { w: [22, 26], h: [118, 146], colours: ["#EDE3CB", "#E7D8B6", "#F2EADA"], accents: [c.clay, c.green, c.navy, c.plum, c.ochre], source: false, noun: "Link" },
};

function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
}

const pick = ([min, max]: [number, number], n: number) => min + (n % (max - min + 1));

// Scrolls are drawn as true cylinders: strips arranged in a ring around a vertical axis, each darkened by how far it
// turns from a light at the front left. The strip count is a balance between a smooth silhouette and DOM size.
const scrollStrips = 12;
const scrollStripStyles = Array.from({ length: scrollStrips }, (_, i) => {
  const angle = (360 / scrollStrips) * i;
  const light = Math.cos(((angle + 30) * Math.PI) / 180);
  return { "--strip-a": `${angle}deg`, "--strip-shade": (0.3 * (1 - Math.max(light, -0.2))).toFixed(3) } as React.CSSProperties;
});

/** `entries` are the newest few to draw; `total` is the whole shelf, for the caption. */
export default function HomeBookshelf({ entries: newest, total = newest.length }: { entries: BookshelfEntry[]; total?: number }) {
  const [active, setActive] = useState<number | null>(null);
  const entries = bookshelfCategories.flatMap(category => newest.filter(entry => entry.category === category));
  const lastAdded = newest.reduce((latest, entry) => entry.addedAt > latest ? entry.addedAt : latest, "");
  if (!entries.length) return <div className="drawn-shelf drawn-shelf-empty">
    <div className="drawn-shelf-books" aria-hidden="true"><span className="drawn-shelf-bookend" /><span className="drawn-shelf-bookend" /></div>
    <div className="drawn-shelf-plank" aria-hidden="true" />
    <p className="bookshelf-empty">{bookshelfEmptyText}</p>
  </div>;
  const shown = active === null ? null : entries[active];
  // The last object leans against the bookend when the shelf has a few items.
  const leaning = entries.length > 2 ? entries.length - 1 : -1;
  // Colours come from the URL hash; when two neighbours would match, the next colour in that kind's list is used.
  let previousColour = "";
  const colours = entries.map(entry => {
    const h = hash(entry.url), list = kinds[entry.type].colours;
    let colour = list[(h >>> 11) % list.length];
    if (colour === previousColour && list.length > 1) colour = list[(list.indexOf(colour) + 1) % list.length];
    previousColour = colour;
    return colour;
  });
  return <div className="drawn-shelf">
    <ul className="drawn-shelf-books" onMouseLeave={() => setActive(null)}>
      {entries.map((entry, i) => {
        const h = hash(entry.url), kind = kinds[entry.type];
        const width = pick(kind.w, h), height = pick(kind.h, h >>> 5);
        const style = {
          "--item-w": `${width}px`,
          "--item-h": `${height}px`,
          "--item-bg": colours[i],
          ...(kind.accents && { "--item-accent": kind.accents[(h >>> 17) % kind.accents.length] }),
        } as React.CSSProperties;
        return <li key={entry.url} className={i === leaning ? "drawn-shelf-leaning" : undefined} style={style}>
          <a className={`shelf-item shelf-item-${entry.type}`} href={entry.url} target="_blank" rel="noopener noreferrer"
            aria-label={`${entry.title}, ${entry.source}, ${bookshelfTypeLabels[entry.type]}, ${bookshelfCategoryLabels[entry.category]} (opens in a new tab)`}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}>
            <span className="shelf-item-top" aria-hidden="true" />
            {/* A leaning object turns its back cover towards the viewer; scrolls are cylinders and need no face. */}
            {i === leaning && entry.type !== "other" && <span className="shelf-item-side" aria-hidden="true" />}
            {entry.type === "other" && scrollStripStyles.map((stripStyle, k) => <span key={k} className="scroll-strip" style={stripStyle} aria-hidden="true" />)}
            {entry.type !== "other" && <span className="shelf-item-label" aria-hidden="true">
              <span className="shelf-item-title">{entry.title}</span>
              {kind.source && <span className="shelf-item-source">{entry.source}</span>}
            </span>}
          </a>
        </li>;
      })}
      <li aria-hidden="true"><span className="drawn-shelf-bookend" /></li>
    </ul>
    <div className="drawn-shelf-plank" aria-hidden="true" />
    {/* Visual caption only; each item's aria-label already names the entry. */}
    <p className="drawn-shelf-caption" aria-hidden="true">
      {shown ? <><strong>{shown.title} ↗</strong><span>{kinds[shown.type].noun} · {bookshelfCategoryLabels[shown.category]} · {shown.source}</span></>
        : <span>{total} {total === 1 ? "thing" : "things"} I&rsquo;ve read lately, last added {formatDate(lastAdded)}<span className="drawn-shelf-hint-hover">. Point at one to see what it is.</span><span className="drawn-shelf-hint-touch">. Tap one to open it.</span></span>}
    </p>
  </div>;
}
