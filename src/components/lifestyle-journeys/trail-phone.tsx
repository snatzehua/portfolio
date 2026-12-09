import type { ReactNode } from "react";
import t from "./trail-phone.module.css";

/*
 * The phone the author takes out on the Camino (Best Idea chapter): it rises from the bottom of the screen as if taken out
 * of a pocket while the credential opens (author request, 7 December 2026), so it is `held` and casts no ground shadow. Drawn in the waymarker's
 * language: a lightly 3D slab seen from just above (its top edge and right side just visible), light from the front left
 * (a lit left rim, volume keys catching the light), a contact shadow and a soft cast back and to the right.
 * The body is one SVG (viewBox 100 × 214, so 1 unit = 1cqi of .phone); the screen is HTML laid over the SVG's screen
 * rectangle. The screen holds the film: pass a <Film> as children. Without children it shows an honest "coming soon"
 * card. Nothing around the screen is transformed or masked, so a video inside stays pixel-aligned.
 * --screen (0–1, default 1) from the scene powers the display on; the base style is the finished, lit screen.
 */

// Depth of the slab in the marker's oblique projection: up and to the right, away from the light.
const depth = [0, .25, .5, .75, 1].map((t) => [3.2 * t, -2.4 * t]);

export default function TrailPhone({ children, className, held }: { children?: ReactNode; className?: string; held?: boolean }) {
  return (
    <div className={`${t.phone} ${className ?? ""}`}>
      <svg className={t.body} viewBox="0 0 100 214" aria-hidden="true">
        <defs>
          <linearGradient id="trail-phone-edge" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="16">
            <stop offset="0" stopColor="#9aa0a6" />
            <stop offset=".5" stopColor="#5b6167" />
            <stop offset="1" stopColor="#22262a" />
          </linearGradient>
          <linearGradient id="trail-phone-frame" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#7c8288" />
            <stop offset=".08" stopColor="#3d4247" />
            <stop offset=".9" stopColor="#2c3034" />
            <stop offset="1" stopColor="#1d2023" />
          </linearGradient>
          {/* Soft shadows as gradients, not blur filters: the phone moves, and a filter would re-render every frame. */}
          <radialGradient id="trail-phone-cast">
            <stop offset="0" stopColor="#3b2618" stopOpacity=".3" />
            <stop offset="1" stopColor="#3b2618" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="trail-phone-contact">
            <stop offset=".55" stopColor="#2e1d12" stopOpacity=".5" />
            <stop offset="1" stopColor="#2e1d12" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Shadows on the ground: a soft cast back and to the right, a tight contact line at the foot (none when held). */}
        {!held && <ellipse cx="74" cy="204" rx="40" ry="7" fill="url(#trail-phone-cast)" transform="rotate(-12 74 204)" />}
        {!held && <ellipse cx="49" cy="207.8" rx="47" ry="2.2" fill="url(#trail-phone-contact)" />}

        {/* The slab: the face swept back along the depth vector shows the top edge (lit) and the right side (shade). */}
        {depth.map(([x, y]) => <rect key={x} x={3 + x} y={12 + y} width="88" height="196" rx="13" fill="url(#trail-phone-edge)" />)}

        {/* Volume keys on the lit left edge. */}
        <rect className={t.key} x="1.4" y="52" width="2.6" height="13" rx="1" />
        <rect className={t.key} x="1.4" y="69" width="2.6" height="13" rx="1" />

        {/* Front: a metal rim lit from the left, then the black glass. */}
        <rect x="3" y="12" width="88" height="196" rx="13" fill="url(#trail-phone-frame)" />
        <rect x="4.4" y="13.4" width="85.2" height="193.2" rx="11.8" fill="#0a0c0d" />
        <path className={t.rimLit} d="M3.4 190V25c0-6.8 5-12.6 12.6-12.6H70" />
        <circle className={t.camera} cx="47" cy="17.2" r="1.25" />
      </svg>

      <div className={t.screen}>
        {children ?? (
          <p className={t.placeholder}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M10 8.2v7.6l6-3.8z" /></svg>
            <span>Camino video</span>
            <span className={t.soon}>coming soon</span>
          </p>
        )}
        <span className={t.off} aria-hidden="true" />
        <span className={t.glass} aria-hidden="true" />
      </div>
    </div>
  );
}
