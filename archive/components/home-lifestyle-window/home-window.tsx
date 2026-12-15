"use client";

import Image from "next/image";
import { Link } from "next-view-transitions";
import { useEffect, useRef } from "react";
import "./home-window.css";

/*
 * Homepage Lifestyle (author request, 14 December 2026; it was a darkened full-width banner with its copy over the
 * photo): the forest path seen through a long, low basement window in a white-painted frame, with a single latch on
 * the sash's top rail. The photo is no longer darkened, so the heading and link sit above the window and the line
 * under it, in the page's own type. The window has depth: the opening is set into the wall (its reveals shaded where
 * the front-left light cannot reach) above a sill, and the sash is a hopper hinged along its bottom rail that tips in
 * towards the room on hover and keyboard focus, opening a gap along the top (CSS). The view slides slightly behind
 * the opening as the page scrolls, the other way from the window, up and down (VIEW_Y px either way; a 3D tilt and a
 * sideways shift with the mouse pointer were tried the same day and dropped). Transform only, eased each frame while
 * the window is on screen; still with reduced motion. The whole window is one link to /lifestyle. Styles in
 * home-window.css.
 */
const VIEW_Y = 3; // px either way, over the way the window travels up the screen
const EASE = .12; // fraction of the remaining way covered each frame

export default function HomeWindow() {
  const glass = useRef<HTMLSpanElement>(null);
  const view = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pane = glass.current, scene = view.current;
    if (!pane || !scene || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let now = 0, goal = 0;
    let frame = 0;
    const aim = () => {
      const box = pane.getBoundingClientRect();
      // The window is near the end of the page, so it never reaches the top of the screen: the drift runs over the
      // way it can actually travel, from its middle at the bottom edge of the screen (just coming on: the view sits
      // high, as the scene through a window below the eye does) to where it sits with the page scrolled to its end
      // (the view low), so the whole drift is seen.
      const middle = box.top + box.height / 2;
      const end = middle - (document.documentElement.scrollHeight - innerHeight - scrollY); // its middle at the page's end
      const span = Math.max(1, innerHeight - end);
      const travelled = Math.max(0, Math.min(1, (innerHeight - middle) / span));
      goal = (1 - travelled * 2) * VIEW_Y;
    };
    const tick = () => {
      now += (goal - now) * EASE;
      scene.style.transform = `translate3d(0, ${now.toFixed(2)}px, 0)`;
      frame = Math.abs(goal - now) > .05 ? requestAnimationFrame(tick) : 0;
    };
    const scroll = () => { aim(); if (!frame) frame = requestAnimationFrame(tick); };
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { addEventListener("scroll", scroll, { passive: true }); scroll(); }
      else removeEventListener("scroll", scroll);
    });
    watch.observe(pane);
    aim(); now = goal; scene.style.transform = `translate3d(0, ${now.toFixed(2)}px, 0)`;
    return () => {
      watch.disconnect();
      removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <Link className="window" href="/lifestyle" aria-label="Lifestyle: what I do in my spare time">
    <span ref={glass} className="window-opening">
      <span className="window-outside"><span ref={view} className="window-view"><Image src="/images/path.jpg" alt="A stone path winding through a quiet forest" fill sizes="(max-width: 1200px) 100vw, 1180px" /></span></span>
      <span className="window-reveal" aria-hidden="true" />
      <span className="window-sash" aria-hidden="true">
        <span className="window-pane" />
        <svg className="window-latch" viewBox="0 0 48 20" focusable="false">
          <defs>
            <linearGradient id="window-latch-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbfbf8" /><stop offset=".55" stopColor="#e4e3dd" /><stop offset="1" stopColor="#c3c2bb" /></linearGradient>
          </defs>
          {/* Shadow, base plate with two screws, then the lever turned down along the rail. */}
          <rect x="9.5" y="5.5" width="30" height="11" rx="3" fill="#272b28" fillOpacity=".16" />
          <rect x="8" y="3.5" width="30" height="11" rx="3" fill="url(#window-latch-metal)" stroke="#9c9b94" strokeOpacity=".6" strokeWidth=".6" />
          <circle cx="12.5" cy="9" r="1.3" fill="#a9a8a1" /><circle cx="33.5" cy="9" r="1.3" fill="#a9a8a1" />
          <path d="M21 10.5h17.5a3 3 0 0 1 0 6H23a3 3 0 0 1-3-3v-1" fill="#272b28" fillOpacity=".18" transform="translate(1.4 1.6)" />
          <path d="M21 10.5h17.5a3 3 0 0 1 0 6H23a3 3 0 0 1-3-3v-1" fill="url(#window-latch-metal)" stroke="#8f8e87" strokeOpacity=".7" strokeWidth=".6" />
          <circle cx="23" cy="9" r="3.6" fill="url(#window-latch-metal)" stroke="#8f8e87" strokeOpacity=".7" strokeWidth=".6" />
          <path d="M22 11h15.5" stroke="#fff" strokeOpacity=".8" strokeWidth=".7" />
        </svg>
      </span>
    </span>
    <span className="window-sill" aria-hidden="true" />
  </Link>;
}
