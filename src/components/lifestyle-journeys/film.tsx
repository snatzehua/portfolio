"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useModalDialog } from "@/components/portfolio/use-modal-dialog";
import s from "./journeys.module.css";

type FilmProps = {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
  className?: string;
  /** A short muted loop inside the frame while its chapter is active (desktop, motion and data allowing). */
  ambient?: boolean;
  /** A lighter file for that loop (smaller, silent); Watch still plays `src`. */
  ambientSrc?: string;
  sizes?: string;
};

type Connection = EventTarget & { saveData?: boolean };

/*
 * Videos never sit over a hero image: each one lives inside a physical frame (a coach window, a phone,
 * a polaroid) and shows its poster. Watch opens the full film with sound in the shared modal dialog (use-modal-dialog.ts);
 * closing pauses it, and the paused film stays in place while the dialog fades out (and resumes if Watch is pressed again).
 * An ambient film's muted loop exists only on desktop without reduced motion or data saver, and plays only while its
 * chapter (the [data-scene] around it, which journey-scroller.tsx marks [data-active]) is the one in view. Both follow
 * changes as they happen: a resize, a changed preference, a new chapter.
 */
export default function Film({ src, poster, width, height, label, className, ambient, ambientSrc, sizes = "50vw" }: FilmProps) {
  const button = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [watched, setWatched] = useState(false);
  const { open, close, dialogProps } = useModalDialog(() => player.current?.pause());
  const [loop, setLoop] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!ambient) return;
    const scene = button.current?.closest("[data-scene]");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = matchMedia("(min-width: 900px)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const sync = () => {
      const allowed = wide.matches && !still.matches && !connection?.saveData;
      setLoop(allowed);
      setPlaying(allowed && !!scene?.hasAttribute("data-active"));
    };
    sync();
    const chapter = new MutationObserver(sync);
    if (scene) chapter.observe(scene, { attributeFilter: ["data-active"] });
    still.addEventListener("change", sync);
    wide.addEventListener("change", sync);
    connection?.addEventListener("change", sync);
    return () => {
      chapter.disconnect();
      still.removeEventListener("change", sync);
      wide.removeEventListener("change", sync);
      connection?.removeEventListener("change", sync);
    };
  }, [ambient]);

  // Runs once the loop's <video> is in place as well as on every change, so an active chapter starts without a scroll.
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (playing) element.play().catch(() => {});
    else element.pause();
  }, [loop, playing]);

  return (
    <>
      <button ref={button} type="button" className={`${s.film} ${className ?? ""}`} onClick={() => { open(); if (watched) player.current?.play().catch(() => {}); else setWatched(true); }} aria-label={`Watch: ${label}`}>
        <Image className={s.filmPoster} src={poster} alt="" fill sizes={sizes} />
        {loop && <video ref={video} className={s.filmLoop} src={ambientSrc ?? src} muted loop playsInline preload="none" aria-hidden="true" />}
        <span className={s.filmPlay} aria-hidden="true">
          <svg width="10" height="12" viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z" fill="currentColor" /></svg>
          Watch
        </span>
      </button>
      <dialog {...dialogProps} className={`photo-dialog ${s.filmDialog}`} aria-label={label}>
        <div className="photo-dialog-content">
          <div className="photo-dialog-toolbar"><span>{label}</span><button autoFocus onClick={close} aria-label="Close film">Close <span aria-hidden="true">×</span></button></div>
          {watched && <video ref={player} className={s.filmPlayer} src={src} poster={poster} width={width} height={height} controls autoPlay playsInline />}
        </div>
      </dialog>
    </>
  );
}
