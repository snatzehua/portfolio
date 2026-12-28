"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from "react";
import { Link } from "next-view-transitions";
import { bookshelfCategories, bookshelfCategoryLabels, bookshelfTypeLabels, type BookshelfEntry } from "@/content/types";
import { shelfItems, type ShelfItem } from "./shelf-objects";
import "./drawn-shelf.css";
import "./drawn-shelf-css3d.css";

// The drawn Bookshelf, one set of objects at two lengths (rules in docs/drawn-object-design.md; objects in
// shelf-objects.ts; styling in drawn-shelf.css, then drawn-shelf-css3d.css). Since 28 December 2026 (author decision,
// after trying a CSS 3D and a Three.js version) the objects are real CSS 3D boxes (spine, top and both sides) standing
// on a plank that is a box too, all in a perspective that follows the page's scrolling (drawn-shelf-css3d.css), lit
// from the front left like the framed prints on the projects page.
// - "home": one row (the author's highlights, or a mix across fields) that scrolls sideways if it overflows. Each
//   object is its own link; on touch screens, where spines are too narrow to tap, the whole shelf is one link to the list.
// - "index": the Bookshelf on /reading (its own section since 13 December 2026), one shelf per field, stacked (author request, 13 December 2026), each
//   scrolling sideways past the edges of the column when it overflows (drag, arrows, the scrub rule, or a trackpad). The
//   shelves are seen from an eye level at the middle of the screen: one below it is seen from above (more of the tops of
//   its books and of its plank), one above it from below (the tops go, the plank's underside shows), changing as the
//   page scrolls. They carry some wear and a plaster wall, with fixed shading and no cast shadows. The list below is the accessible version, so the shelves are hidden from assistive technology and
//   their spines and controls are mouse-only (spines are spans on touch screens). `lifted` tips, and scrolls into view,
//   the spine of the row being pointed at in the list; `onPoint` reports the spine being pointed at, so its row can light
//   up.

/** True on touch screens without hover. */
export function useTouch() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const query = matchMedia("(hover: none)");
    const update = () => setTouch(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return touch;
}

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Point = (url: string | null) => void;

/** What is drawn for one entry: a link on screens with a pointer, a plain drawing on touch screens. */
function ShelfObject({ item, touch, index, onPoint }: { item: ShelfItem; touch: boolean; index: boolean; onPoint: (url: string | null) => void }) {
  const { entry } = item;
  const className = `shelf-item shelf-item-${item.object === "ledger" ? "hardback shelf-item-ledger" : item.object}${item.object === "hardback" && item.width < 30 ? " shelf-item-slim" : ""}`;
  const face = <>
    <span className="shelf-item-top" aria-hidden="true" />
    <span className="shelf-item-side shelf-item-side-l" aria-hidden="true" />
    <span className="shelf-item-side shelf-item-side-r" aria-hidden="true" />
    <span className="shelf-item-label" aria-hidden="true"><span className="shelf-item-print">
      <span className="shelf-item-title">{item.title}</span>
      {item.credit && <span className="shelf-item-credit">{item.credit}</span>}
    </span></span>
    {item.call && <span className="shelf-item-call" aria-hidden="true"><span>arXiv</span><span>{item.call[0]}</span><span>{item.call[1]}</span></span>}
    {item.kind && <span className="shelf-item-kind" aria-hidden="true"><span>{item.kind}</span></span>}
  </>;
  if (touch) return <span className={className}>{face}</span>;
  return <a className={className} href={entry.url} target="_blank" rel="noopener noreferrer" draggable={false} tabIndex={index ? -1 : undefined}
    aria-label={index ? undefined : `${entry.title}, ${entry.source}, ${bookshelfTypeLabels[entry.type]}, ${bookshelfCategoryLabels[entry.category]} (opens in a new tab)`}
    onMouseEnter={() => onPoint(entry.url)} onFocus={() => onPoint(entry.url)} onBlur={() => onPoint(null)}>{face}</a>;
}

/** The objects of one shelf, ending in a bookend. On /reading each shelf starts with a plaque naming its field, as a
 *  library labels its shelves (author request, 13 December 2026): since 14 December a thin brass sign screwed to the
 *  wall beside the books, centred on their height (it was a brass plate on a black block standing on the plank). It
 *  scrolls with the books, is not a link and ignores the pointer, so a drag can start on it. */
/** The homepage's books lean left on one another (author, 28 December 2026: "lean all the books… slightly more all the way
 *  down"; only the last one leaned before). The first field stands straight, as what the rest lean on; from the next
 *  field on, each book leans a little more than the one before it, from LEAN_FROM to LEAN_TO degrees. Each pivots on its near
 *  foot, set out from its neighbour just far enough to rest on it: its side on the neighbour's top corner or, if it is
 *  too short to reach that, its top corner on the neighbour's side. Returns each book's angle, the gap before it and
 *  how far up its side the two touch (null for a straight one). */
const LEAN_FROM = 2.5, LEAN_TO = 11.5;
function leans(items: ShelfItem[]) {
  const next = items.findIndex((item, i) => i > 0 && item.fieldStart);
  const first = next > 0 ? next : items.length - 1;
  const steps = items.length - 1 - first;
  let before = 0; // the neighbour's angle, in radians
  return items.map((item, i) => {
    if (i === 0 || i < first) return null;
    const degrees = steps > 0 ? LEAN_FROM + (LEAN_TO - LEAN_FROM) * (i - first) / steps : LEAN_TO;
    const angle = degrees * Math.PI / 180, { width, height } = items[i - 1];
    // The neighbour's right side, measured from its near foot: its lower corner, then its top corner.
    const footX = width * Math.cos(before), footY = width * Math.sin(before);
    const topX = footX - height * Math.sin(before), topY = footY + height * Math.cos(before);
    const reach = item.height * Math.cos(angle);
    const foot = reach >= topY ? topX + topY * Math.tan(angle)
      : footX - (reach - footY) * Math.tan(before) + item.height * Math.sin(angle);
    before = angle;
    return { "--lean": `${degrees.toFixed(2)}deg`, "--lean-gap": `${(foot - width).toFixed(1)}px`, "--lean-rest": `${(Math.min(reach, topY) / Math.cos(angle)).toFixed(1)}px` };
  });
}

function Books({ items, touch, index, lifted, onPoint, plaque }: { items: ShelfItem[]; touch: boolean; index: boolean; lifted: string | null; onPoint: Point; plaque?: string }) {
  const lean = index ? [] : leans(items);
  return <ul className="drawn-shelf-books" aria-hidden={touch || undefined} onMouseLeave={() => onPoint(null)}>
    {plaque && <li className="drawn-shelf-plaque-slot" aria-hidden="true"><span className="drawn-shelf-plaque"><span>{plaque}</span></span></li>}
    {items.map((item, i) => { const leaning = lean[i] ?? null; return <li key={item.entry.url} data-url={item.entry.url}
      className={[i > 0 && item.fieldStart && !leaning && "drawn-shelf-field-start", leaning && "is-leaning", lifted === item.entry.url && "is-lifted"].filter(Boolean).join(" ") || undefined}
      style={{ "--item-w": `${item.width}px`, "--item-h": `${item.height}px`, ...leaning } as CSSProperties}><span className="shelf-stand"><ShelfObject item={item} touch={touch} index={index} onPoint={onPoint} /></span></li>; })}
    <li aria-hidden="true" style={{ "--item-h": "96px" } as CSSProperties}><span className="shelf-stand"><span className="drawn-shelf-bookend"><span className="drawn-shelf-bookend-side" /><span className="drawn-shelf-bookend-side drawn-shelf-bookend-side-r" /></span></span></li>
  </ul>;
}

/** Visual caption only: each object's label (home) or the list (index) already names the entry. */
function Caption({ entry, idle }: { entry?: BookshelfEntry; idle?: ReactNode }) {
  return <p className="drawn-shelf-caption" aria-hidden="true">
    {entry ? <><strong>{entry.title} ↗</strong><span className="meta-line"><span>{bookshelfTypeLabels[entry.type]}</span><span>{bookshelfCategoryLabels[entry.category]}</span><span>{entry.source}</span></span></>
      : idle ? <span>{idle}</span> : null}
  </p>;
}

/** The bookcase of /reading: its shelves, one per field, in one scroller running past the edges of the column, so the
 *  whole case moves sideways together when it overflows (author, 15 December 2026; each shelf scrolled on its own
 *  before), with its controls under it and a caption under each shelf naming the object pointed at on it. */
function ShelfCase({ rows, touch, lifted, pointed, point }: { rows: ShelfItem[][]; touch: boolean; lifted: string | null; pointed: string | null; point: Point }) {
  // The scroller, its scrub thumb (moved directly on scroll, without re-rendering) and the arrows' end states.
  const scroller = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false, scrollable: false });
  const sync = useCallback(() => {
    const el = scroller.current, bar = thumb.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (bar) {
      const visible = el.scrollWidth ? el.clientWidth / el.scrollWidth : 1;
      bar.style.transform = `translateX(${(max > 0 ? el.scrollLeft / max : 0) * (1 - visible) * 100}%) scaleX(${visible})`;
    }
    const start = el.scrollLeft <= 1, end = el.scrollLeft >= max - 1, scrollable = max > 1;
    setEnds(previous => previous.start === start && previous.end === end && previous.scrollable === scrollable ? previous : { start, end, scrollable });
  }, []);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, [sync, touch]);
  useEffect(() => { sync(); }, [ends.scrollable, sync]);
  const scrollTo = (left: number) => scroller.current?.scrollTo({ left, behavior: reducedMotion() ? "auto" : "smooth" });
  const page = (direction: 1 | -1) => { const el = scroller.current; if (el) scrollTo(el.scrollLeft + direction * el.clientWidth * .7); };

  // A row pointed at in the list brings its spine into view if it is off the visible part of the bookcase.
  useEffect(() => {
    const el = scroller.current;
    if (!el || !lifted) return;
    const spine = [...el.querySelectorAll<HTMLElement>("li[data-url]")].find(li => li.dataset.url === lifted);
    if (!spine) return;
    // Measured on screen, since the track is zoomed.
    const frame = el.getBoundingClientRect(), box = spine.getBoundingClientRect(), inset = 48;
    if (box.left < frame.left + inset || box.right > frame.right - inset) el.scrollTo({ left: el.scrollLeft + box.left - frame.left - (frame.width - box.width) / 2, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [lifted]);

  // Dragging with a mouse moves the bookcase; a drag never opens the spine it started on.
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragStart = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || !scroller.current) return;
    drag.current = { x: event.clientX, left: scroller.current.scrollLeft, moved: false };
  };
  const dragMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current, el = scroller.current;
    if (!state || !el || (event.buttons & 1) === 0) return;
    const dx = event.clientX - state.x;
    if (!state.moved && Math.abs(dx) > 4) { state.moved = true; el.setPointerCapture(event.pointerId); setDragging(true); point(null); }
    if (state.moved) el.scrollLeft = state.left - dx;
  };
  // The click that ends a drag (if any) comes straight after the release; clear the drag once it has been seen.
  const dragEnd = () => { setDragging(false); setTimeout(() => { drag.current = null; }, 0); };

  // The scrub rule: press or drag along it to move the bookcase to that point.
  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    const el = scroller.current;
    if (!el || (event.type === "pointermove" && (event.buttons & 1) === 0)) return;
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    el.scrollLeft = share * el.scrollWidth - el.clientWidth / 2;
  };

  return <>
    <div ref={scroller} className={`drawn-shelf-scroller${dragging ? " is-dragging" : ""}`} onScroll={sync}
      onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd}
      onClickCapture={event => { if (drag.current?.moved) { event.preventDefault(); event.stopPropagation(); } drag.current = null; }}>
      <div className="drawn-shelf-case">
        {rows.map(items => {
          const current = pointed === null ? undefined : items.find(item => item.entry.url === pointed)?.entry;
          return <div key={items[0].entry.category} className="drawn-shelf-row">
            <div className="drawn-shelf-track">
              <Books items={items} touch={touch} index lifted={lifted} onPoint={url => { if (!drag.current?.moved) point(url); }} plaque={bookshelfCategoryLabels[items[0].entry.category]} />
              <div className="drawn-shelf-plank"><span className="drawn-shelf-plank-under" /></div>
            </div>
            <Caption entry={current} />
          </div>;
        })}
      </div>
    </div>
    {!touch && ends.scrollable && <div className="drawn-shelf-controls">
      <div className="drawn-shelf-scrub" onPointerDown={scrub} onPointerMove={scrub}><span ref={thumb} className="drawn-shelf-scrub-thumb" /></div>
      <button type="button" className="button drawn-shelf-arrow drawn-shelf-arrow-back" tabIndex={-1} disabled={ends.start} onClick={() => page(-1)}><span>←</span></button>
      <button type="button" className="button drawn-shelf-arrow drawn-shelf-arrow-forward" tabIndex={-1} disabled={ends.end} onClick={() => page(1)}><span>→</span></button>
    </div>}
  </>;
}

/** Fits each spine's whole title on its spine (author, 28 December 2026: long titles were cut off with an ellipsis).
 *  The title may run to four lines down the spine; where it doesn't fit at its own size, its type is made a little
 *  smaller, step by step, down to 6.5px. Only a title too long even then keeps the ellipsis. Run once the fonts have
 *  loaded and whenever the rows change; it measures, so it never runs while scrolling. */
const SPINE_MIN_PX = 6.5;
function useSpineFit(root: RefObject<HTMLDivElement | null>, key: string) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let cancelled = false;
    const fit = () => {
      if (cancelled) return;
      for (const title of el.querySelectorAll<HTMLElement>(".shelf-item-title")) {
        const label = title.closest<HTMLElement>(".shelf-item-label"), print = title.parentElement;
        if (!label || !print) continue;
        title.classList.remove("is-clamped");
        title.style.removeProperty("font-size");
        title.style.removeProperty("line-height");
        const style = getComputedStyle(title);
        const base = parseFloat(style.fontSize), ratio = parseFloat(style.lineHeight) / base || 1.15;
        const fits = (size: number) => title.scrollHeight <= title.clientHeight + 1 && print.offsetWidth <= label.clientWidth + .5
          && title.scrollWidth <= size * ratio * 4 + 1;
        let size = base;
        while (!fits(size) && size > SPINE_MIN_PX) {
          size = Math.max(SPINE_MIN_PX, size * .94);
          title.style.fontSize = `${size.toFixed(2)}px`;
          title.style.lineHeight = `${(size * ratio).toFixed(2)}px`;
        }
        if (!fits(size)) title.classList.add("is-clamped");
      }
    };
    fit();
    document.fonts?.ready.then(fit);
    return () => { cancelled = true; };
  }, [root, key]);
}

type Props = {
  entries: BookshelfEntry[];
  variant: "home" | "index";
  /** Caption while nothing is pointed at (home), or the line above the shelves (index). Hover and touch hints go in
   *  .drawn-shelf-hint-hover / -touch spans, switched by CSS so nothing changes after hydration. */
  idle: ReactNode;
  /** home: where the shelf links on touch screens, and that link's label. */
  touchLink?: { href: string; label: string };
  lifted?: string | null;
  onPoint?: (url: string | null) => void;
};

export default function DrawnShelf({ entries, variant, idle, touchLink, lifted = null, onPoint }: Props) {
  const touch = useTouch();
  const index = variant === "index";
  const items = shelfItems(entries);
  const [pointed, setPointed] = useState<string | null>(null);
  const point = (url: string | null) => { setPointed(url); onPoint?.(url); };
  const root = useRef<HTMLDivElement>(null);
  // index: one shelf per field, in the fields' order.
  const rows = index ? bookshelfCategories.map(category => items.filter(item => item.entry.category === category)).filter(row => row.length > 0) : [];
  useSpineFit(root, rows.map(row => row.map(item => item.entry.url).join()).join("|") + (touch ? "t" : ""));
  const modes = " is-3d is-css3d";

  if (index) return <div ref={root} className={`drawn-shelf drawn-shelf-index${modes}`} aria-hidden="true">
    <p className="drawn-shelf-intro"><span>{idle}</span></p>
    <ShelfCase rows={rows} touch={touch} lifted={lifted} pointed={pointed} point={point} />
  </div>;

  const books = <Books items={items} touch={touch} index={false} lifted={null} onPoint={point} />;
  return <div ref={root} className={`drawn-shelf drawn-shelf-home${modes}`}>
    <div className="drawn-shelf-scroll"><div className="drawn-shelf-stage">
      {touch && touchLink ? <Link className="drawn-shelf-link" href={touchLink.href} aria-label={touchLink.label}>{books}</Link> : books}
      <div className="drawn-shelf-plank" aria-hidden="true"><span className="drawn-shelf-plank-under" /></div>
    </div></div>
    <Caption entry={pointed === null ? undefined : entries.find(entry => entry.url === pointed)} idle={idle} />
  </div>;
}
