"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useModalDialog } from "@/components/portfolio/use-modal-dialog";
import Film from "./film";
import { Label, scene, type Clip } from "./scene";
import { mountJapanMap } from "./japan-map/engine";
import "./japan-map/japan-map.css";
import s from "./journeys.module.css";

/*
 * 04 Japan (21 December 2026, after the standalone study in output/japan-cartographic): a scroll-driven map of the
 * author's two trips, 2024–25 (Kagoshima to Asahikawa, with the vlog) and 2023 (Tokyo to Enoshima), on one map with a
 * selector. The film takes the right side at full height and the map follows it scene by scene (scrolling takes the
 * map back; Follow the film returns it); on phones the film comes after the map and round stills from it mark the
 * stops instead. The map is drawn by japan-map/engine.js from public/lifestyle/japan/ (map.json, the relief and the
 * stills, built in the study by src/export-site.cjs), fetched only as the chapter nears. Styles in
 * japan-map/japan-map.css. Text on the map is the author's itinerary; the label is the chapter's (chapters.ts).
 */

const INDEX = 4;
const japanFilm: Clip = { src: "/videos/lifestyle/japan.mp4", poster: "/videos/lifestyle/japan.jpg", width: 720, height: 1280, alt: "Vlog of 34 days in Japan" };
type MapApi = { dialog: (open: boolean) => void; destroy: () => void };

export default function JapanMapScene() {
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const api = useRef<MapApi | null>(null);
  const [watched, setWatched] = useState(false);
  const { open, close, dialogProps } = useModalDialog(() => { player.current?.pause(); api.current?.dialog(false); });

  // Load the map's data once the chapter is within two screens, then hand the stage to the engine.
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let cancelled = false;
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      fetch("/lifestyle/japan/map.json")
        .then((response) => response.json())
        .then((data) => { if (!cancelled) api.current = mountJapanMap(element, data) as MapApi; })
        .catch((error) => console.error("Japan map:", error));
    }, { rootMargin: "200% 0px" });
    near.observe(element);
    return () => { cancelled = true; near.disconnect(); api.current?.destroy(); api.current = null; };
  }, []);

  function watch() {
    api.current?.dialog(true);
    open();
    if (watched) player.current?.play().catch(() => {});
    else setWatched(true);
  }

  const props = scene(INDEX, "");
  return (
    <section {...props} style={{ ...props.style, height: "auto" }}>
      <div id="jm-track" className="jm-track">
        <div ref={root} className={`${s.stage} jm`}>
          <div id="jm-stage">
            <canvas id="jm-map" role="img" aria-label="Map of the journey from Kagoshima to Asahikawa" />
            <div className="jm-scrim" aria-hidden="true" />
            <div id="jm-label">
              <Label index={INDEX}>
                <p>Two trips: 23 days in 2023, then another 34 over the new year of 2025, from Kagoshima all the way up to Asahikawa.</p>
                <div id="jm-region" />
              </Label>
            </div>
            <div id="jm-travel"><div id="jm-place" /><nav aria-label="Jump to a region" /></div>
            <div id="jm-scale">
              <ul id="jm-legend" aria-label="Transport" />
              <div id="jm-measure">
                <svg id="jm-north" width="14" height="26" viewBox="0 0 14 26" role="img" aria-label="North"><text x="7" y="8" textAnchor="middle">N</text><path d="M7 11 L11 24 L7 21 L3 24 Z" /></svg>
                <div><span id="jm-distance" /><div id="jm-rule" /></div>
              </div>
            </div>
            <div id="jm-trips" role="group" aria-label="Trip" />
            <div id="jm-inset" aria-hidden="true" />
            {/* The bubble's still: a small film frame the engine swaps in as stops pass (not a next/image). */}
            <div id="jm-moment" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="moment-flip"><div className="moment-arm"><svg className="moment-shape" width="1" height="1"><path /></svg><div className="moment-disc"><img alt="" /></div></div></div>
            </div>
            <div id="jm-hint">Scroll to travel ↓</div>
          </div>
          <div id="jm-film-section" className="away" role="region" aria-label="Film">
            <div id="jm-window">
              <button id="jm-film-button" type="button" className="jm-film" onClick={watch} aria-label={`Watch: ${japanFilm.alt}`}>
                <Image className="jm-film-poster" src={japanFilm.poster} alt="" fill sizes="(max-width: 700px) 100vw, 30vw" />
                <video id="jm-film-loop" className="jm-film-loop" muted playsInline preload="none" aria-hidden="true" hidden />
                <span className="jm-film-play" aria-hidden="true">
                  <svg width="10" height="12" viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z" fill="currentColor" /></svg>
                  Watch
                </span>
              </button>
              <button id="jm-follow" type="button" className="jm-follow" hidden>Follow the film</button>
            </div>
          </div>
          <div className="jm-access"><p>The journey, stop by stop.</p><ol id="jm-list" /></div>
        </div>
      </div>
      <div className="jm-phone-film">
        <Film {...japanFilm} label={japanFilm.alt} sizes="100vw" />
      </div>
      <dialog {...dialogProps} className="photo-dialog jm-dialog" aria-label={japanFilm.alt}>
        <div className="photo-dialog-content">
          <div className="photo-dialog-toolbar"><span>{japanFilm.alt}</span><button autoFocus onClick={close} aria-label="Close film">Close <span aria-hidden="true">×</span></button></div>
          {watched && <video ref={player} className="jm-player" src={japanFilm.src} poster={japanFilm.poster} controls autoPlay playsInline />}
        </div>
      </dialog>
    </section>
  );
}
