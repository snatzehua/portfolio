"use client";

import { useEffect, useState } from "react";
import { Link } from "next-view-transitions";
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
const essayStock = ["#E8DFC9", "#DCCFB2", "#EFE9DC", "#D9E2D6", "#EAD6CD", "#EFE3B8"];

// Types with finishes (below) take their colours from the finish.
type Kind = { w: [number, number]; h: [number, number]; colours?: string[]; accents?: string[]; source: boolean; noun: string };

// Finishes vary the material within a type, picked from the URL hash like size and colour. Each finish brings its own
// colours (light ones carry dark print). Styling: .shelf-finish-* in writing-section.css.
type Finish = { name: string; colours: string[] };
const finishes: Partial<Record<BookshelfType, Finish[]>> = {
  book: [
    { name: "cloth", colours: [c.green, c.ink, c.oxblood, c.navy, c.teal, c.plum, c.olive] }, // book cloth, gilt
    { name: "linen", colours: ["#D8CCB0", "#B9C2AE", "#AFC0CC", "#D9B9A7", "#CDBE93"] }, // pale linen, ink print
    { name: "leather", colours: ["#5A3221", "#3B2A22", "#6B2B24", "#2F3A2E"] }, // raised bands, gilt
    { name: "printed", colours: ["#E9E1CF", "#E0B872", "#A9BFA4", "#D9A3A0", "#A9BFCF"] }, // paper over boards, printed pattern, ink print
  ],
  tool: [
    { name: "board", colours: [c.mustard, c.green, c.clay, c.navy, c.teal, c.oxblood] }, // grained board
    { name: "gloss", colours: ["#C8433A", "#2F6FA8", "#E9B93A", "#3E8E5E", "#2B2E31", "#E4E2DC"] }, // polypropylene
    { name: "marble", colours: ["#2B2E31", c.oxblood, c.navy, c.green] }, // cloud-marbled board, cloth-trimmed
    { name: "cloth", colours: [c.green, c.navy, "#4A4F55", c.oxblood, c.olive] }, // archival, cloth-covered
  ],
  essay: [
    { name: "head", colours: essayStock }, // publisher band at the head
    { name: "foot", colours: essayStock }, // band at the foot, rule at the head
    { name: "solid", colours: [c.clay, c.green, c.navy, c.plum, c.ochre] }, // spine in the publisher colour
  ],
  article: [
    { name: "gloss", colours: [c.clay, c.ochre, c.steel, c.plum, c.teal, c.rose, c.green] },
    { name: "matte", colours: ["#E7E1D3", "#D9DED8", "#C9D6C4", "#EBCFB9", "#D6D2E4"] }, // uncoated stock, dark print
  ],
};
const finishOf = (entry: BookshelfEntry) => {
  const list = finishes[entry.type];
  return list ? list[(hash(entry.url) >>> 23) % list.length] : undefined;
};

const kinds: Record<BookshelfType, Kind> = {
  book: { w: [32, 46], h: [150, 178], source: true, noun: "Book" },
  essay: { w: [20, 28], h: [128, 148], accents: [c.clay, c.green, c.navy, c.ochre, c.plum], source: true, noun: "Essay" },
  paper: { w: [16, 24], h: [160, 172], colours: ["#FBFAF6", "#F3F0E7", "#F4ECD6"], accents: [c.ink, c.ink, c.green, c.clay, c.navy], source: false, noun: "Paper" },
  article: { w: [12, 17], h: [148, 162], source: false, noun: "Article" },
  video: { w: [26, 28], h: [134, 136], colours: ["#1F2321", "#22303D", "#26352E"], accents: ["#F4EFE2", "#F2E2A6", "#EBD3CB", "#D7E2E5"], source: false, noun: "Video" },
  podcast: { w: [17, 19], h: [108, 110], colours: [c.sage, c.peach, c.lavender, c.mustard, c.seafoam, c.blush], source: false, noun: "Podcast" },
  tool: { w: [40, 48], h: [150, 160], source: false, noun: "Tool" },
  other: { w: [22, 26], h: [118, 146], colours: ["#EDE3CB", "#E7D8B6", "#F2EADA"], accents: [c.clay, c.green, c.navy, c.plum, c.ochre], source: false, noun: "Other" },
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

/** `entries` are the objects to draw: the author's highlights, or the newest few when `highlights` is false; `total`
 *  is the whole shelf, for the caption. */
export default function HomeBookshelf({ entries: newest, total = newest.length, highlights = false }: { entries: BookshelfEntry[]; total?: number; highlights?: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  // Spines are too narrow to tap one by one (12-48px). On touch screens the whole shelf is one link to the full list,
  // and still scrolls sideways; with a mouse or keyboard each object is its own link.
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const query = matchMedia("(hover: none)");
    const update = () => setTouch(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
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
  // Colours come from the URL hash; when two neighbours would match, the next colour in that list is used.
  let previousColour = "";
  const colours = entries.map(entry => {
    const h = hash(entry.url), list = finishOf(entry)?.colours ?? kinds[entry.type].colours ?? [c.ink];
    let colour = list[(h >>> 11) % list.length];
    if (colour === previousColour && list.length > 1) colour = list[(list.indexOf(colour) + 1) % list.length];
    previousColour = colour;
    return colour;
  });
  const books = <ul className="drawn-shelf-books" aria-hidden={touch || undefined} onMouseLeave={() => setActive(null)}>
      {entries.map((entry, i) => {
        const h = hash(entry.url), kind = kinds[entry.type], finish = finishOf(entry);
        const objectClass = `shelf-item shelf-item-${entry.type}${finish ? ` shelf-finish-${finish.name}` : ""}`;
        const width = pick(kind.w, h), height = pick(kind.h, h >>> 5);
        const style = {
          "--item-w": `${width}px`,
          "--item-h": `${height}px`,
          "--item-bg": colours[i],
          ...(kind.accents && { "--item-accent": kind.accents[(h >>> 17) % kind.accents.length] }),
        } as React.CSSProperties;
        const face = <>
            <span className="shelf-item-top" aria-hidden="true" />
            {/* A leaning object turns its back cover towards the viewer; scrolls are cylinders and need no face. */}
            {i === leaning && entry.type !== "other" && <span className="shelf-item-side" aria-hidden="true" />}
            {entry.type === "other" && scrollStripStyles.map((stripStyle, k) => <span key={k} className="scroll-strip" style={stripStyle} aria-hidden="true" />)}
            {entry.type !== "other" && <span className="shelf-item-label" aria-hidden="true">
              <span className="shelf-item-title">{entry.title}</span>
              {kind.source && <span className="shelf-item-source">{entry.source}</span>}
            </span>}
          </>;
        return <li key={entry.url} className={i === leaning ? "drawn-shelf-leaning" : undefined} style={style}>
          {touch ? <span className={objectClass}>{face}</span>
            : <a className={objectClass} href={entry.url} target="_blank" rel="noopener noreferrer"
              aria-label={`${entry.title}, ${entry.source}, ${bookshelfTypeLabels[entry.type]}, ${bookshelfCategoryLabels[entry.category]} (opens in a new tab)`}
              onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}>{face}</a>}
        </li>;
      })}
      <li aria-hidden="true"><span className="drawn-shelf-bookend" /></li>
    </ul>;
  return <div className="drawn-shelf">
    {touch ? <Link className="drawn-shelf-link" href="/writing#bookshelf" aria-label={`Bookshelf: ${highlights ? `highlights from ${total} ${total === 1 ? "thing" : "things"} I've read` : `${total} ${total === 1 ? "thing" : "things"} I've read lately`}. Open the full list`}>{books}</Link> : books}
    <div className="drawn-shelf-plank" aria-hidden="true" />
    {/* Visual caption only; each item's aria-label already names the entry. */}
    <p className="drawn-shelf-caption" aria-hidden="true">
      {shown ? <><strong>{shown.title} ↗</strong><span>{kinds[shown.type].noun} · {bookshelfCategoryLabels[shown.category]} · {shown.source}</span></>
        : <span>{highlights ? <>Highlights from {total} {total === 1 ? "thing" : "things"} I&rsquo;ve read</>
          : <>{total} {total === 1 ? "thing" : "things"} I&rsquo;ve read lately, last added {formatDate(lastAdded)}</>}<span className="drawn-shelf-hint-hover">. Point at one to see what it is.</span><span className="drawn-shelf-hint-touch">. Tap the shelf for the full list.</span></span>}
    </p>
  </div>;
}
