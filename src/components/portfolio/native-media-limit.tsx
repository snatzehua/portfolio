"use client";

import { useEffect } from "react";

/*
 * Puts --media-viewport-width (the viewport less any scrollbar, for the full-bleed Lifestyle stages) and --media-dpr
 * (PhotoGallery caps photos at their native pixel size) on <html>. The frame renders it once, so the values are already
 * in place when a page mounts: set on a page's own wrapper they restyled every element under it on each visit, which
 * held up the switch to Lifestyle. Only changed values are written, since any change restyles the whole document.
 */
export default function NativeMediaLimit() {
  useEffect(() => {
    const root = document.documentElement;
    const set = (name: string, value: string) => {
      if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
    };
    let query: MediaQueryList | undefined;
    function syncDensity() {
      query?.removeEventListener("change", syncDensity);
      const density = window.devicePixelRatio || 1;
      set("--media-dpr", String(density));
      query = window.matchMedia(`(resolution: ${density}dppx)`);
      query.addEventListener("change", syncDensity);
    }
    const syncWidth = () => set("--media-viewport-width", `${root.clientWidth}px`);
    syncDensity();
    syncWidth();
    const observer = new ResizeObserver(syncWidth);
    observer.observe(root);
    return () => {
      observer.disconnect();
      query?.removeEventListener("change", syncDensity);
    };
  }, []);

  return null;
}
