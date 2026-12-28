"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// PROTOTYPE (28 December 2026, books-3d-prototypes branch): three ways to draw the Bookshelf, so the author can compare
// them on the same pages before one is kept.
// - "current": the drawn CSS shelf as it is on main (each object seen from its own viewpoint, painted light).
// - "css": the same objects as real CSS 3D boxes (spine, top and both sides) in one shared perspective per shelf, seen
//   from the middle of the screen, standing on a plank with a real top face (drawn-shelf-css3d.css).
// - "three": a WebGL scene drawn with Three.js over the shelf's layout (shelf-three.ts): modelled books (rounded spines,
//   boards, page blocks), one camera at the middle of the screen, a light that follows the pointer and soft shadows.
// Picked with ?books=current|css|three or the switch in the corner, remembered in localStorage.

export type ShelfRenderer = "current" | "css" | "three";
const renderers: { id: ShelfRenderer; label: string }[] = [
  { id: "current", label: "Current" },
  { id: "css", label: "CSS 3D" },
  { id: "three", label: "Three.js" },
];
const KEY = "portfolio-books-prototype";
const EVENT = "portfolio-books-prototype";
const DEFAULT: ShelfRenderer = "three";

const isRenderer = (value: string | null): value is ShelfRenderer => renderers.some(renderer => renderer.id === value);

function read(): ShelfRenderer {
  const query = new URLSearchParams(location.search).get("books");
  if (isRenderer(query)) return query;
  try { const saved = localStorage.getItem(KEY); if (isRenderer(saved)) return saved; } catch { /* private mode */ }
  return DEFAULT;
}

function choose(renderer: ShelfRenderer) {
  try { localStorage.setItem(KEY, renderer); } catch { /* private mode */ }
  const url = new URL(location.href);
  url.searchParams.set("books", renderer);
  history.replaceState(history.state, "", url);
  dispatchEvent(new CustomEvent(EVENT));
}

/** The renderer in use. "current" until the browser has read the choice, so the server and the first paint agree. */
export function useShelfRenderer() {
  const [renderer, setRenderer] = useState<ShelfRenderer>("current");
  useEffect(() => {
    const update = () => setRenderer(read());
    update();
    addEventListener(EVENT, update);
    return () => removeEventListener(EVENT, update);
  }, []);
  return renderer;
}

/** The prototype switch, pinned to the bottom right of the window. */
export function ShelfRendererSwitch({ renderer, note }: { renderer: ShelfRenderer; note?: string | null }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(<div className="shelf-renderer-switch" role="group" aria-label="Bookshelf prototype">
    <span className="shelf-renderer-switch-label">Books</span>
    {renderers.map(option => <button key={option.id} type="button" aria-pressed={renderer === option.id} onClick={() => choose(option.id)}>{option.label}</button>)}
    {note && <span className="shelf-renderer-switch-note" role="status">{note}</span>}
  </div>, document.body);
}
