"use client";

import { useEffect, useRef, type ReactNode } from "react";

// The muted pointer light of /reading's shelves (useShelfLight in drawn-shelf.tsx) on the homepage shelf, without its
// sheen (see writing-section.css). Per object: --sx, where the light is across from it (1, the resting light from the
// front left, casts its shadow right; -1, a light to its right, casts it left), and --sy, where it is up or down,
// already scaled by how far the light is on, so nothing is set on the wrapper (an inherited property there would
// restyle the whole shelf every frame). writing-section.css turns these into the swinging wall shadows and the leaning
// plank shadows; nothing changes layout. Listens only while the shelf is on screen, follows only a mouse, and runs a
// frame loop only while the light is moving. The pointer is followed anywhere on the page. Off on touch screens and with reduced motion, where the resting light
// stays (the properties are removed once it has faded out, so the shelf is then exactly the resting one).

/** How far across the screen an object is from the light when its shadow falls fully to one side (screen px). */
const LIGHT_SPREAD = 560;
/** The light follows the pointer a little behind it, and comes on and goes off gently (time constants, ms). */
const LIGHT_LAG_MS = 90;
const LIGHT_FADE_MS = 260;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

function light(el: HTMLElement) {
  // Object centres, relative to the wrapper; measured when the light comes on and when the row scrolls or resizes.
  let objects: { li: HTMLElement; x: number; y: number }[] = [];
  const measure = () => {
    const origin = el.getBoundingClientRect();
    objects = [...el.querySelectorAll<HTMLElement>(".drawn-shelf-books > li")].map(li => {
      const box = li.getBoundingClientRect();
      return { li, x: box.left + box.width / 2 - origin.left, y: box.top + box.height / 2 - origin.top };
    });
  };
  const state = { x: 0, y: 0, toX: 0, toY: 0, on: 0, goal: 0, frame: 0, last: 0 };
  const rest = () => {
    objects.forEach(({ li }) => { li.style.removeProperty("--sx"); li.style.removeProperty("--sy"); });
  };
  const tick = (time: number) => {
    const dt = Math.min(64, Math.max(0, time - state.last));
    state.last = time;
    const follow = 1 - Math.exp(-dt / LIGHT_LAG_MS), fade = 1 - Math.exp(-dt / LIGHT_FADE_MS);
    state.x += (state.toX - state.x) * follow;
    state.y += (state.toY - state.y) * follow;
    state.on += (state.goal - state.on) * fade;
    if (Math.abs(state.goal - state.on) < .002) state.on = state.goal;
    // Faded out: hand the shelf back to the stylesheet's resting light.
    if (state.on === 0 && state.goal === 0) { rest(); state.frame = 0; return; }
    const origin = el.getBoundingClientRect();
    objects.forEach(({ li, x, y }) => {
      const across = clamp((origin.left + x - state.x) / LIGHT_SPREAD, -1, 1);
      const down = clamp((origin.top + y - state.y) / LIGHT_SPREAD, -1, 1);
      li.style.setProperty("--sx", (1 + (across - 1) * state.on).toFixed(3));
      li.style.setProperty("--sy", (down * state.on).toFixed(3));
    });
    const moving = Math.abs(state.toX - state.x) > .5 || Math.abs(state.toY - state.y) > .5 || state.on !== state.goal;
    state.frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const run = () => { if (!state.frame) { state.last = performance.now(); state.frame = requestAnimationFrame(tick); } };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    if (state.on === 0 && state.goal === 0) { measure(); state.x = event.clientX; state.y = event.clientY; addEventListener("scroll", run, { passive: true }); }
    state.toX = event.clientX;
    state.toY = event.clientY;
    state.goal = 1;
    run();
  };
  const leave = () => { if (state.goal === 0) return; state.goal = 0; removeEventListener("scroll", run); run(); };
  // The row scrolls sideways when it overflows (narrow windows): its objects move under a still light.
  const rowScroll = () => { if (state.goal > 0 || state.on > 0) { measure(); run(); } };
  const resize = () => { if (state.on > 0) measure(); };

  let listening = false;
  const listen = (on: boolean) => {
    if (on === listening) return;
    listening = on;
    if (on) {
      addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      el.addEventListener("scroll", rowScroll, { capture: true, passive: true });
      addEventListener("resize", resize);
    } else {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      el.removeEventListener("scroll", rowScroll, { capture: true });
      removeEventListener("resize", resize);
      removeEventListener("scroll", run);
      cancelAnimationFrame(state.frame);
      Object.assign(state, { on: 0, goal: 0, frame: 0 });
      rest();
    }
  };
  const watch = new IntersectionObserver(([entry]) => listen(entry.isIntersecting));
  watch.observe(el);
  return () => { watch.disconnect(); listen(false); };
}

/** Wraps the homepage shelf and lights it from the mouse pointer, wherever the pointer is on the page (author, 28
 *  December 2026; it followed only a pointer over the shelf before), while the shelf is on screen; it fades back to the
 *  resting light when the pointer leaves the window. */
export default function HomeShelfLight({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"), touch = matchMedia("(hover: none)");
    let stop: (() => void) | null = null;
    const sync = () => {
      stop?.();
      stop = reduced.matches || touch.matches ? null : light(el);
    };
    sync();
    reduced.addEventListener("change", sync);
    touch.addEventListener("change", sync);
    return () => { stop?.(); reduced.removeEventListener("change", sync); touch.removeEventListener("change", sync); };
  }, []);
  return <div ref={root} className="home-shelf-light">{children}</div>;
}
