import type { ReactNode } from "react";
import p from "./iphone.module.css";

/*
 * A modern iPhone seen flat from the front (author requests, 7 December 2026: flat and realistic), in its real
 * proportions (71.6 × 147.6 mm): a titanium band with its antenna breaks, a thin even black border, the display's
 * rounded corners, the Dynamic Island, the status bar (Apple's customary 9:41, signal, Wi-Fi, battery) and the home
 * indicator; the side buttons just show beyond the band. No logo. It plays a 9:16 film the way the Photos app does,
 * filling the width with black above and below. Pass a <Film> as children. Lengths are in cqi of the phone so it
 * scales as one piece; nothing around the film is transformed or masked. The shadow is cast by the body (band and
 * keys) alone, never by the playing film, as with the Norway camera (vlog-camera.module.css).
 */
export default function IPhone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`${p.phone} ${className ?? ""}`}>
      <span className={p.body} aria-hidden="true">
        <span className={`${p.key} ${p.action}`} />
        <span className={`${p.key} ${p.volUp}`} />
        <span className={`${p.key} ${p.volDown}`} />
        <span className={`${p.key} ${p.power}`} />
        <span className={p.band}><span className={p.antenna} /></span>
      </span>
      <div className={p.display}>
        <div className={p.film}>{children}</div>
        <span className={p.status} aria-hidden="true">
          <span className={p.time}>9:41</span>
          <svg className={p.icons} viewBox="0 0 68 12">
            <g fill="#fff">
              <rect x="0" y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.6" width="3" height="6.4" rx=".8" />
              <rect x="10" y="3.2" width="3" height="8.8" rx=".8" /><rect x="15" y=".8" width="3" height="11.2" rx=".8" />
              <path d="M31 12 L27.6 8.4 A4.8 4.8 0 0 1 34.4 8.4 Z" />
              <path d="M25.4 6.2 A7.9 7.9 0 0 1 36.6 6.2 L35.4 7.4 A6.2 6.2 0 0 0 26.6 7.4 Z" />
              <path d="M23.2 4 A11 11 0 0 1 38.8 4 L37.6 5.2 A9.3 9.3 0 0 0 24.4 5.2 Z" />
              <rect x="45" y="1" width="20" height="10" rx="3" fill="none" stroke="#ffffff73" strokeWidth="1" />
              <rect x="46.8" y="2.8" width="13.4" height="6.4" rx="1.6" />
              <path d="M66.2 4.4 Q67.6 4.6 67.6 6 Q67.6 7.4 66.2 7.6 Z" fill="#ffffff73" />
            </g>
          </svg>
        </span>
        <span className={p.island} aria-hidden="true" />
        <span className={p.home} aria-hidden="true" />
        <span className={p.glare} aria-hidden="true" />
      </div>
    </div>
  );
}
