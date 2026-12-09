import type { ReactNode } from "react";
import s from "./seatback.module.css";

/*
 * The back of the seat in front, with the film playing on its built-in screen. The upholstered shell,
 * headrest cover, controls and tray are decorative; only the film button inside the screen is interactive.
 * Nothing here is 3D-transformed or masked around the screen: the video layer stays pixel-aligned.
 */
/*
 * Upholstered shell, drawn once as a static SVG in seat-width units (1 unit = 1cqi; y = 0 is the top of the seatback
 * box, the housing starts at y = 11.5). A coach-seat silhouette: an integrated head section, domed and a little
 * narrower, eases down through a soft concave neck into rounded shoulders, which roll into straight side bolsters
 * running off the bottom. A cloth headrest cover wraps over the crown and hangs to a gently sagging hem.
 * Light from the front left: the left shoulder roll is lit, the right side falls into shade.
 */
const SEAT =
  "M0 410L0 22C0 13.5 2.2 6.8 7 4.2C9.6 2.8 12.4 2.2 14.6 1.2C16.4 .4 17-2.2 18.6-3.8C20.4-5.6 23-6.4 27-6.8" +
  "C38-7.6 62-7.6 73-6.8C77-6.4 79.6-5.6 81.4-3.8C83-2.2 83.6.4 85.4 1.2C87.6 2.2 90.4 2.8 93 4.2" +
  "C97.8 6.8 100 13.5 100 22L100 410Z";
/** The same outline, open, round the shoulders and crown only (for the shoulder-roll light). */
const CROWN =
  "M0 44L0 22C0 13.5 2.2 6.8 7 4.2C9.6 2.8 12.4 2.2 14.6 1.2C16.4 .4 17-2.2 18.6-3.8C20.4-5.6 23-6.4 27-6.8" +
  "C38-7.6 62-7.6 73-6.8C77-6.4 79.6-5.6 81.4-3.8C83-2.2 83.6.4 85.4 1.2C87.6 2.2 90.4 2.8 93 4.2" +
  "C97.8 6.8 100 13.5 100 22L100 44";
/** Stitched seam 1.9 units inside the piping. */
const SEAM =
  "M1.9 410L1.9 22C1.9 14.6 3.9 9 8 6.6C10.5 5.2 13.2 4.4 15.6 3.2C17.8 2.1 18.6-.6 20.1-2.2C21.8-3.9 24.2-4.5 27.3-4.9" +
  "C38.2-5.7 61.8-5.7 72.7-4.9C75.8-4.5 78.2-3.9 79.9-2.2C81.4-.6 82.2 2.1 84.4 3.2C86.8 4.4 89.5 5.2 92 6.6" +
  "C96.1 9 98.1 14.6 98.1 22L98.1 410";
const COVER =
  "M19.5-4.5C21.9-5.9 24-6.5 27-6.9C38-7.8 62-7.8 73-6.9C76-6.5 78.1-5.9 80.5-4.5C81.5-2 81.6 3 81.2 7.6" +
  "C81.1 9 80.2 9.7 78.6 9.8C65 10.4 35 10.4 21.4 9.8C19.8 9.7 18.9 9 18.8 7.6C18.4 3 18.5-2 19.5-4.5Z";
const COVER_TOP = "M20-4.3C22.2-5.6 24.2-6.2 27-6.55C38-7.4 62-7.4 73-6.55C75.8-6.2 77.8-5.6 80-4.3";

function Shell({ id }: { id: string }) {
  const u = (name: string) => `url(#${id}-${name})`;
  return (
    <span className={s.shell} aria-hidden="true">
      <svg viewBox="-4 -10 108 410" preserveAspectRatio="xMidYMin slice" focusable="false">
        <defs>
          <clipPath id={`${id}-seat`}><path d={SEAT} /></clipPath>
          <clipPath id={`${id}-cover`}><path d={COVER} /></clipPath>
          <linearGradient id={`${id}-base`} gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="0" y2="200">
            <stop offset="0" stopColor="#353e4a" /><stop offset=".6" stopColor="#232a33" /><stop offset="1" stopColor="#1c2229" />
          </linearGradient>
          {/* side bolsters, lit from the left */}
          <linearGradient id={`${id}-bolster`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity=".08" /><stop offset=".06" stopColor="#fff" stopOpacity="0" />
            <stop offset=".075" stopColor="#000" stopOpacity="0" /><stop offset=".08" stopColor="#000" stopOpacity=".15" />
            <stop offset=".095" stopColor="#000" stopOpacity="0" /><stop offset=".905" stopColor="#000" stopOpacity="0" />
            <stop offset=".92" stopColor="#000" stopOpacity=".2" /><stop offset=".926" stopColor="#fff" stopOpacity=".03" />
            <stop offset=".94" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".32" />
          </linearGradient>
          {/* soft key light from the front left */}
          <radialGradient id={`${id}-key`} gradientUnits="userSpaceOnUse" cx="22" cy="4" r="56" gradientTransform="translate(22 4) scale(1 .9) translate(-22 -4)">
            <stop offset="0" stopColor="#fff" stopOpacity=".11" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          {/* the crown and shoulder roll catch the light, more on the left; it fades out before the straight sides */}
          <radialGradient id={`${id}-roll`} gradientUnits="userSpaceOnUse" cx="42" cy="-2" r="66" gradientTransform="translate(42 -2) scale(1 .4) translate(-42 2)">
            <stop offset="0" stopColor="#fff" stopOpacity=".17" /><stop offset=".6" stopColor="#fff" stopOpacity=".1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          {/* woven moquette */}
          <pattern id={`${id}-weave`} patternUnits="userSpaceOnUse" width=".42" height=".42" patternTransform="rotate(45)">
            <rect width=".14" height=".42" fill="#fff" fillOpacity=".03" />
            <rect x=".21" width=".14" height=".42" fill="#000" fillOpacity=".09" />
          </pattern>
          <linearGradient id={`${id}-cloth`} gradientUnits="userSpaceOnUse" x1="0" y1="-7.5" x2="0" y2="10">
            <stop offset=".1" stopColor="#f6f1e4" /><stop offset=".3" stopColor="#ebe4d2" /><stop offset=".886" stopColor="#dfd6c0" />
          </linearGradient>
          <linearGradient id={`${id}-drape`} gradientUnits="userSpaceOnUse" x1="18.5" y1="0" x2="81.5" y2="0">
            <stop offset="0" stopColor="#fff9ea" stopOpacity=".33" /><stop offset=".3" stopColor="#fff9ea" stopOpacity="0" />
            <stop offset=".78" stopColor="#9c8d6c" stopOpacity="0" /><stop offset="1" stopColor="#9c8d6c" stopOpacity=".22" />
          </linearGradient>
          <linearGradient id={`${id}-hem`} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="10.4">
            <stop offset="0" stopColor="#d8ceb7" /><stop offset="1" stopColor="#c9bc9f" />
          </linearGradient>
          <pattern id={`${id}-thread`} patternUnits="userSpaceOnUse" width=".45" height="1">
            <rect width=".14" height="1" fill="#8a7c5c" fillOpacity=".05" />
          </pattern>
        </defs>

        {/* contact shadow on the cabin behind: the outline dropped a little, feathered by stacked strokes */}
        <g transform="translate(0 2.2)" fill="none" stroke="#000">
          <path d={SEAT} strokeWidth="5" strokeOpacity=".1" />
          <path d={SEAT} strokeWidth="3" strokeOpacity=".14" />
          <path d={SEAT} strokeWidth="1.4" strokeOpacity=".2" fill="#000" fillOpacity=".35" />
        </g>

        {/* upholstery */}
        <path d={SEAT} fill={u("base")} />
        <g clipPath={u("seat")}>
          <path d={SEAT} fill={u("bolster")} />
          <path d={SEAT} fill={u("key")} />
          <path d={SEAT} fill={u("weave")} />
          {/* rounded shoulders and crown: a lit roll just inside the edge, softer further in */}
          <path d={CROWN} fill="none" stroke={u("roll")} strokeWidth="9" strokeOpacity=".45" />
          <path d={CROWN} fill="none" stroke={u("roll")} strokeWidth="4.2" />
          {/* welt groove and piping, inside the outline, the piping's lit edge round the crown */}
          <path d={SEAT} fill="none" stroke="#151a20" strokeWidth="1.9" />
          <path d={SEAT} fill="none" stroke="#3f4955" strokeWidth="1.1" />
          <path d={CROWN} fill="none" stroke={u("roll")} strokeWidth=".35" transform="translate(.25 .35)" />
        </g>
        <path d={SEAM} fill="none" stroke="#fff" strokeOpacity=".11" strokeWidth=".16" strokeDasharray=".55 .4" />
        {/* bolster seams down both sides */}
        <path d="M7.4 14V410M92.6 14V410" fill="none" stroke="#fff" strokeOpacity=".08" strokeWidth=".16" strokeDasharray=".55 .4" />

        {/* headrest cover: cloth over the crown, its shadow on the seat, a hem fold and stitching */}
        <path d={COVER} fill="#000" fillOpacity=".25" transform="translate(0 .5)" />
        <path d={COVER} fill="#000" fillOpacity=".2" transform="translate(.4 1.1)" />
        <path d={COVER} fill={u("cloth")} />
        <g clipPath={u("cover")}>
          <path d={COVER} fill={u("thread")} />
          <path d={COVER} fill={u("drape")} />
          <path d="M18 7.9C35 8.6 65 8.6 82 7.9L82 11L18 11Z" fill={u("hem")} />
          <path d="M18 7.9C35 8.6 65 8.6 82 7.9" fill="none" stroke="#b9ab8c" strokeWidth=".2" />
          <path d={COVER_TOP} fill="none" stroke="#c9bd9f" strokeOpacity=".4" strokeWidth=".3" transform="translate(0 2.1)" />
          <path d={COVER_TOP} fill="none" stroke="#fffdf6" strokeOpacity=".9" strokeWidth=".45" />
        </g>
        <path d="M21.4 9.05C36 9.55 64 9.55 78.6 9.05" fill="none" stroke="#8f8163" strokeWidth=".16" strokeDasharray=".55 .4" />
      </svg>
    </span>
  );
}

/** With no children the screen is switched off (the seat beside the film, used only for composition). */
export default function Seatback({ children, className }: { children?: ReactNode; className?: string }) {
  const off = !children;
  return (
    <div className={`${s.seatback} ${className ?? ""}`} data-off={off || undefined} aria-hidden={off || undefined}>
      {/* The two seats are drawn identically; only their SVG ids differ. */}
      <Shell id={off ? "seatback-off" : "seatback-on"} />
      <div className={s.housing}>
        <div className={s.bezel}>
          <div className={s.screen}>
            {children}
            <span className={s.glass} aria-hidden="true" />
          </div>
        </div>
        <span className={s.controls} aria-hidden="true">
          <span className={s.keys}>
            <i><svg viewBox="0 0 16 16"><path d="M8 2.5v5M4.8 4.6a4.6 4.6 0 1 0 6.4 0" /></svg></i>
            <i><svg viewBox="0 0 16 16"><path d="M2.5 6.2h2.4L8 3.6v8.8L4.9 9.8H2.5zM10.6 8h3" /></svg></i>
            <i><svg viewBox="0 0 16 16"><path d="M2.5 6.2h2.4L8 3.6v8.8L4.9 9.8H2.5zM10.6 8h3M12.1 6.5v3" /></svg></i>
            <i><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.4" /><path d="M8 2v1.6M8 12.4V14M2 8h1.6M12.4 8H14M3.8 3.8l1.1 1.1M11.1 11.1l1.1 1.1M3.8 12.2l1.1-1.1M11.1 4.9l1.1-1.1" /></svg></i>
          </span>
          <span className={s.ports}>
            <b className={off ? s.ledOff : s.led} />
            <b className={s.usb} />
            <b className={s.jack} />
          </span>
        </span>
      </div>
      <span className={s.lower} aria-hidden="true">
        <span className={s.tray}><i className={s.latch} /></span>
        <span className={s.pocket}><i className={s.card} /><i className={s.band} /></span>
        <span className={s.skirt} />
      </span>
    </div>
  );
}
