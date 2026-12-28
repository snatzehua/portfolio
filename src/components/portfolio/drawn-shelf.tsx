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
// on a plank that is a box too, all seen in one shared perspective per shelf from a fixed point just above it, lit
// from the front left like the framed prints on the projects page.
// - "home": one row (the author's highlights, or a mix across fields) that scrolls sideways if it overflows. Each
//   object is its own link; on touch screens, where spines are too narrow to tap, the whole shelf is one link to the list.
// - "index": the Bookshelf on /reading (its own section since 13 December 2026), one shelf per field, stacked (author request, 13 December 2026), each
//   scrolling sideways past the edges of the column when it overflows (drag, arrows, the scrub rule, or a trackpad). The
//   shelves are seen from an eye level at the middle of the screen: one below it is seen from above (more of the tops of
//   its books and of its plank), one above it from below (the tops go, the plank's underside shows), changing as the
//   page scrolls. A muted light follows the mouse pointer over them (cast shadows turn away from it, a faint sheen
//   crosses the spines), and they carry some wear and a plaster wall. The list below is the accessible version, so the shelves are hidden from assistive technology and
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
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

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
    {index && <span className="shelf-item-sheen" aria-hidden="true" />}
  </>;
  if (touch) return <span className={className}>{face}</span>;
  return <a className={className} href={entry.url} target="_blank" rel="noopener noreferrer" draggable={false} tabIndex={index ? -1 : undefined}
    aria-label={index ? undefined : `${entry.title}, ${entry.source}, ${bookshelfTypeLabels[entry.type]}, ${bookshelfCategoryLabels[entry.category]} (opens in a new tab)`}
    onMouseEnter={() => onPoint(entry.url)} onFocus={() => onPoint(entry.url)} onBlur={() => onPoint(null)}>{face}</a>;
}

/** The objects of one shelf, ending in a bookend. On /reading each shelf starts with a plaque naming its field, as a
 *  library labels its shelves (author request, 13 December 2026): since 14 December a thin brass sign screwed to the
 *  wall beside the books, centred on their height (it was a brass plate on a black block standing on the plank). It
 *  scrolls with the books, takes the pointer light, is not a link and ignores the pointer, so a drag can start on it. */
function Books({ items, touch, index, lifted, onPoint, plaque }: { items: ShelfItem[]; touch: boolean; index: boolean; lifted: string | null; onPoint: Point; plaque?: string }) {
  return <ul className="drawn-shelf-books" aria-hidden={touch || undefined} onMouseLeave={() => onPoint(null)}>
    {plaque && <li className="drawn-shelf-plaque-slot" aria-hidden="true"><span className="drawn-shelf-plaque"><span>{plaque}</span></span></li>}
    {items.map((item, i) => <li key={item.entry.url} data-url={item.entry.url}
      className={[i > 0 && item.fieldStart && "drawn-shelf-field-start", lifted === item.entry.url && "is-lifted"].filter(Boolean).join(" ") || undefined}
      style={{ "--item-w": `${item.width}px`, "--item-h": `${item.height}px` } as CSSProperties}><span className="shelf-stand"><ShelfObject item={item} touch={touch} index={index} onPoint={onPoint} /></span></li>)}
    <li aria-hidden="true" style={{ "--item-h": "96px" } as CSSProperties}><span className="shelf-stand"><span className="drawn-shelf-bookend" /></span></li>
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

/** How far above the line a shelf's objects stand on the eye sits (screen px), and how far in front of the page
 *  (drawn-shelf-css3d.css's perspective). From there every shelf shows a little of its books' tops and its plank's
 *  top face, the same on every shelf wherever it is on the screen. */
const EYE_ABOVE = 560;
/** The eye's distance from the page (px); the same as the CSS perspective on each shelf. */
const PERSPECTIVE = 1600;
/** /reading: how far from the middle (px, at most half the window) an object is fully turned. */
const TURN_SPAN = 560;

/** The shared viewpoint of each shelf: across, the middle of the window; up, EYE_ABOVE over the shelf's feet. It is
 *  held in the shelf's own coordinates and doesn't follow the page as it scrolls up or down (author, 28 December
 *  2026: the view used to shift with scrolling); it follows the bookcase when that scrolls sideways, so the viewer
 *  stays where they stand. Measured on resize and sideways scroll only. It also gives each object its distance across
 *  from the eye: the homepage shelf uses it to cancel the sideways part of the perspective (--k), and /reading to
 *  turn the objects away from the middle (--turn, pivoting on the edge nearer the middle, --pivot). */
function useShelfEye(root: RefObject<HTMLDivElement | null>, rowCount: number) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const holders = [...el.querySelectorAll<HTMLElement>(".drawn-shelf-row, .drawn-shelf-scroll")];
    let frame = 0;
    const update = () => {
      frame = 0;
      for (const holder of holders) {
        // Looked up each time: the list is re-rendered (as a link on touch screens) after the first paint.
        const books = holder.querySelector<HTMLElement>(".drawn-shelf-books");
        const box = holder.getBoundingClientRect(), feet = books?.getBoundingClientRect().bottom ?? box.bottom;
        holder.style.setProperty("--p-x", `${(innerWidth / 2 - box.left).toFixed(1)}px`);
        holder.style.setProperty("--p-y", `${(feet - box.top - EYE_ABOVE).toFixed(1)}px`);
        // Each object's distance across from the eye, measured without its own transform (offsets ignore it).
        const flat = holder.classList.contains("drawn-shelf-scroll"), half = innerWidth / 2;
        for (const li of books ? [...books.children] as HTMLElement[] : []) {
          const parent = li.offsetParent as HTMLElement | null;
          if (!parent) continue;
          const dx = parent.getBoundingClientRect().left + li.offsetLeft + li.offsetWidth / 2 - half;
          if (flat) li.style.setProperty("--k", (-dx / PERSPECTIVE).toFixed(4));
          else {
            const turn = Math.max(-1, Math.min(1, dx / Math.min(half, TURN_SPAN)));
            li.style.setProperty("--turn", turn.toFixed(3));
            li.style.setProperty("--pivot", turn < 0 ? "100%" : "0%");
          }
        }
      }
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    // Sideways scrolling of the bookcase (or of the homepage row on narrow screens); page scrolling changes nothing.
    const scrollers = [...el.querySelectorAll<HTMLElement>(".drawn-shelf-scroller, .drawn-shelf-scroll")];
    scrollers.forEach(scroller => scroller.addEventListener("scroll", request, { passive: true }));
    const resize = new ResizeObserver(request);
    resize.observe(el);
    addEventListener("resize", request);
    return () => {
      scrollers.forEach(scroller => scroller.removeEventListener("scroll", request));
      resize.disconnect();
      removeEventListener("resize", request);
      cancelAnimationFrame(frame);
      for (const holder of holders) { holder.style.removeProperty("--p-x"); holder.style.removeProperty("--p-y"); }
      for (const li of el.querySelectorAll<HTMLElement>(".drawn-shelf-books > li")) for (const name of ["--k", "--turn", "--pivot"]) li.style.removeProperty(name);
    };
  }, [root, rowCount]);
}

/** How far across the screen an object is from the light when its shadow falls fully to one side (screen px). */
const LIGHT_SPREAD = 560;
/** The light follows the pointer a little behind it, and comes on and goes off gently (time constants, ms). */
const LIGHT_LAG_MS = 90;
const LIGHT_FADE_MS = 260;

/** /reading: a muted light held where the mouse pointer is over the shelves (author request, 13 December 2026). Per
 *  object: --sx, where the light is across from it (1, the resting light from the front left, casts its shadow right;
 *  -1, a light to its right, casts it left), and --sy, where it is up or down (above it, the shadow drops); on the
 *  shelves, --glow, how far the pointer light is on (0 at rest), which shows a faint sheen moving across the spines.
 *  The cast shadows, the plank shadows' slant and the sheen follow these in drawn-shelf.css; nothing changes layout.
 *  Off on touch screens and with reduced motion, where the resting light stays. */
function useShelfLight(root: RefObject<HTMLDivElement | null>, rowCount: number) {
  useEffect(() => {
    const el = root.current;
    // The homepage shelf has its own light (home-shelf-light.tsx), so it passes no rows.
    if (!el || !rowCount || reducedMotion() || matchMedia("(hover: none)").matches) return;
    const objects = [...el.querySelectorAll<HTMLElement>(".drawn-shelf-books > li")];
    const light = { x: 0, y: 0, toX: 0, toY: 0, on: 0, goal: 0, frame: 0, last: 0 };
    const tick = (time: number) => {
      const dt = Math.min(64, Math.max(0, time - light.last));
      light.last = time;
      const follow = 1 - Math.exp(-dt / LIGHT_LAG_MS), fade = 1 - Math.exp(-dt / LIGHT_FADE_MS);
      light.x += (light.toX - light.x) * follow;
      light.y += (light.toY - light.y) * follow;
      light.on += (light.goal - light.on) * fade;
      if (Math.abs(light.goal - light.on) < .002) light.on = light.goal;
      const height = innerHeight, boxes = objects.map(li => li.getBoundingClientRect());
      objects.forEach((li, i) => {
        const box = boxes[i];
        if (box.bottom < -120 || box.top > height + 120) return;
        const across = clamp((box.left + box.width / 2 - light.x) / LIGHT_SPREAD, -1, 1);
        const down = clamp((box.top + box.height / 2 - light.y) / LIGHT_SPREAD, -1, 1);
        li.style.setProperty("--sx", (1 + (across - 1) * light.on).toFixed(3));
        li.style.setProperty("--sy", (down * light.on).toFixed(3));
      });
      el.style.setProperty("--glow", light.on.toFixed(3));
      const moving = Math.abs(light.toX - light.x) > .5 || Math.abs(light.toY - light.y) > .5 || light.on !== light.goal;
      light.frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const run = () => { if (!light.frame) { light.last = performance.now(); light.frame = requestAnimationFrame(tick); } };
    const move = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      light.toX = event.clientX;
      light.toY = event.clientY;
      if (light.on === 0) { light.x = light.toX; light.y = light.toY; }
      light.goal = 1;
      run();
    };
    const leave = () => { light.goal = 0; run(); };
    // Objects move under a still light when the page or a shelf scrolls.
    const moved = () => { if (light.on > 0) run(); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("scroll", moved, { capture: true, passive: true });
    addEventListener("scroll", moved, { passive: true });
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("scroll", moved, { capture: true });
      removeEventListener("scroll", moved);
      cancelAnimationFrame(light.frame);
    };
  }, [root, rowCount]);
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
  useShelfLight(root, index ? rows.length : 0);
  useShelfEye(root, index ? rows.length : 1);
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
