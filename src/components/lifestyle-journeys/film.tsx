"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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

/*
 * Videos never sit over a hero image: each one lives inside a physical frame (a coach window, a phone,
 * a polaroid) and shows its poster. Watch opens the full film with sound in a dialog.
 */
export default function Film({ src, poster, width, height, label, className, ambient, ambientSrc, sizes = "50vw" }: FilmProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [loop, setLoop] = useState(false);

  useEffect(() => {
    if (!ambient) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setLoop(!matchMedia("(prefers-reduced-motion: reduce)").matches && !connection?.saveData && matchMedia("(min-width: 900px)").matches);
  }, [ambient]);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <button type="button" className={`${s.film} ${className ?? ""}`} onClick={() => setOpen(true)} aria-label={`Watch: ${label}`}>
        <Image className={s.filmPoster} src={poster} alt="" fill sizes={sizes} />
        {loop && <video className={s.filmLoop} data-ambient src={ambientSrc ?? src} muted loop playsInline preload="none" aria-hidden="true" />}
        <span className={s.filmPlay} aria-hidden="true">
          <svg width="10" height="12" viewBox="0 0 10 12"><path d="M0 0l10 6-10 6z" fill="currentColor" /></svg>
          Watch
        </span>
      </button>
      <dialog ref={dialog} className={`photo-dialog ${s.filmDialog}`} aria-label={label} onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="photo-dialog-content">
          <div className="photo-dialog-toolbar"><span>{label}</span><button autoFocus onClick={() => dialog.current?.close()} aria-label="Close film">Close ×</button></div>
          {open && <video className={s.filmPlayer} src={src} poster={poster} width={width} height={height} controls autoPlay playsInline />}
        </div>
      </dialog>
    </>
  );
}
