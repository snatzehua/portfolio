"use client";

import { useLayoutEffect } from "react";

/*
 * Restores the home position (Next's experimental scrollRestoration only affects the Pages Router,
 * so it is not enabled; the browser's native restoration covers back/forward and agrees with the
 * value stored here). The restore is queued from a layout effect:
 * the microtask runs after Next's own navigation scroll in the same commit but before the first
 * paint, so the page never shows the top before jumping. Image ratios reserve their space.
 */
export default function ScrollMemory({ section }: { section: string }) {
  useLayoutEffect(() => {
    const key = `portfolio:scroll:${section}`;
    let active = true;
    const remember = () => {
      try { sessionStorage.setItem(key, String(window.scrollY)); } catch { /* Storage is optional. */ }
    };
    queueMicrotask(() => {
      if (!active) return;
      let previous = 0;
      try { previous = Number(sessionStorage.getItem(key)) || 0; } catch { /* Use the top. */ }
      // Native fragment navigation takes priority over the remembered position.
      if (!window.location.hash) window.scrollTo({ top: previous, behavior: "instant" });
      window.addEventListener("scroll", remember, { passive: true });
    });
    return () => {
      active = false;
      window.removeEventListener("scroll", remember);
    };
  }, [section]);
  return null;
}
