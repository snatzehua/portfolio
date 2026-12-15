/*
 * The drawn parts of a homepage pass (home-passes.tsx), in an 80px frame shown at three quarters size (60px wide),
 * centred on the pass, in frame units from the top of its list item. The hook is a satin-steel wall hook: its round
 * plate and arm (HookPlate, on the wall, behind everything) and the ball of its upturned tip (HookTip, in front of the
 * strap). The strap hangs over the arm at (40, 36), where the pass pivots; its ends meet in a crimp at y = 56–66 with a
 * swivel and a small clasp that passes through the slot of the sleeve, which starts at y = 80 (its slot at 87–94).
 * Light from the front left: lit faces left and top, shade right and bottom, shadows cast down and to the right.
 * Gradients are defined once, in PassDefs.
 */

export function PassDefs() {
  return <svg className="pass-defs" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="lanyard-plate-rim" x1=".15" y1=".1" x2=".85" y2=".9">
        <stop offset="0" stopColor="#fbfaf6" /><stop offset=".5" stopColor="#d3d2cb" /><stop offset="1" stopColor="#8e8d86" />
      </linearGradient>
      <linearGradient id="lanyard-plate-face" x1=".15" y1=".1" x2=".85" y2=".9">
        <stop offset="0" stopColor="#e2e1db" /><stop offset="1" stopColor="#cfcec7" />
      </linearGradient>
      <radialGradient id="lanyard-ball" cx=".34" cy=".3" r=".8">
        <stop offset="0" stopColor="#ffffff" /><stop offset=".38" stopColor="#d9d8d1" /><stop offset="1" stopColor="#85847d" />
      </radialGradient>
      <radialGradient id="lanyard-cast">
        <stop offset="0" stopColor="#302c19" stopOpacity=".18" /><stop offset=".55" stopColor="#302c19" stopOpacity=".09" /><stop offset="1" stopColor="#302c19" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lanyard-steel" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#d6d5ce" /><stop offset=".28" stopColor="#f7f6f1" /><stop offset=".62" stopColor="#c0bfb8" /><stop offset="1" stopColor="#8a8982" />
      </linearGradient>
      <linearGradient id="lanyard-fold" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#2f5f4b" /><stop offset=".4" stopColor="#2a5745" /><stop offset="1" stopColor="#1d4234" />
      </linearGradient>
    </defs>
  </svg>;
}

// The plate: a flat steel disc with a chamfered edge (lit top left, shaded bottom right), and the arm coming out of its
// centre towards the viewer and down to where the strap hangs on it.
export function HookPlate() {
  return <svg className="pass-hook" viewBox="0 0 80 48" aria-hidden="true" focusable="false">
    <circle cx="43" cy="16" r="12" fill="url(#lanyard-cast)" />
    <circle cx="40" cy="12" r="9" fill="url(#lanyard-plate-rim)" />
    <circle cx="40" cy="12" r="8.9" fill="none" stroke="#45433a" strokeOpacity=".28" strokeWidth=".5" />
    <circle cx="40" cy="12" r="7.6" fill="url(#lanyard-plate-face)" />
    <path d="M39.6 14.5H43.2V27H39.6Z" fill="#302c19" fillOpacity=".18" />
    <path d="M38.2 12H41.8V27H38.2Z" fill="url(#lanyard-steel)" />
    <circle cx="40" cy="12" r="2.4" fill="url(#lanyard-ball)" />
  </svg>;
}

export function HookTip() {
  return <svg className="pass-hook pass-hook-tip" viewBox="0 0 80 48" aria-hidden="true" focusable="false">
    <circle cx="41.6" cy="38" r="4.8" fill="#0b1c14" fillOpacity=".32" />
    <circle cx="40" cy="36" r="4.4" fill="url(#lanyard-ball)" />
    <circle cx="40" cy="36" r="4.15" fill="none" stroke="#45433a" strokeOpacity=".35" strokeWidth=".5" />
    <circle cx="38.7" cy="34.6" r="1" fill="#fff" fillOpacity=".9" />
  </svg>;
}

// The strap: fold over the hook, the strand in front (left) and the one behind (right), then the crimp, swivel and clasp.
const FOLD = "M27.5 36A12.5 12.5 0 0 1 52.5 36H43.5A3.5 3.5 0 0 0 36.5 36Z";
const FRONT = "M27.5 36 33 60.5H42L36.5 36Z";
const BACK = "M43.5 36 38 60.5H47L52.5 36Z";
const CRIMP = "M34 56H46A2 2 0 0 1 48 58V64A2 2 0 0 1 46 66H34A2 2 0 0 1 32 64V58A2 2 0 0 1 34 56Z";
const SWIVEL = "M38.8 65.5H41.2A1.2 1.2 0 0 1 42.4 66.7V69.5A1.2 1.2 0 0 1 41.2 70.7H38.8A1.2 1.2 0 0 1 37.6 69.5V66.7A1.2 1.2 0 0 1 38.8 65.5Z";
const CLASP = "M40 70.2C44.6 71.6 46.1 77.4 46.1 82.8 46.1 88.3 43.5 92 40 92 36.5 92 33.9 88.3 33.9 82.8 33.9 77.4 35.4 71.6 40 70.2Z"
  + "M40 74.6C42.3 75.6 43.2 79.2 43.2 82.9 43.2 86.5 41.8 88.9 40 88.9 38.2 88.9 36.8 86.5 36.8 82.9 36.8 79.2 37.7 75.6 40 74.6Z";

export function Strap() {
  const strap = <><path d={FOLD} /><path d={FRONT} /><path d={BACK} /></>;
  const hardware = <><path d={CRIMP} /><path d={SWIVEL} /><path d={CLASP} fillRule="evenodd" /></>;
  return <svg className="pass-strap" viewBox="0 0 80 98" aria-hidden="true" focusable="false">
    <defs><clipPath id="pass-strap-back"><path d={BACK} /></clipPath></defs>
    <g fill="#302c19" opacity=".09" transform="translate(3 5)">{strap}</g>
    <g fill="#302c19" opacity=".06" transform="translate(5 8.5)">{strap}</g>
    <g fill="#302c19" opacity=".035" transform="translate(7 12)">{strap}</g>
    <g fill="#302c19" opacity=".2" transform="translate(1.2 1.8)">{hardware}</g>
    <path d={BACK} fill="#1f4436" />
    <path d={FRONT} transform="translate(1.6 1)" fill="#08150f" fillOpacity=".4" clipPath="url(#pass-strap-back)" />
    <path d={FRONT} fill="#2a5745" />
    <path d={FOLD} fill="url(#lanyard-fold)" />
    <path d="M27.9 36 33.4 60M27.9 36A12.1 12.1 0 0 1 36 24.6" fill="none" stroke="#6d9784" strokeOpacity=".55" strokeWidth=".7" />
    <path d="M52.1 36 46.6 60M52.1 36A12.1 12.1 0 0 0 44 24.6" fill="none" stroke="#0d2219" strokeOpacity=".45" strokeWidth=".7" />
    <g fill="url(#lanyard-steel)" stroke="#45433a" strokeOpacity=".42" strokeWidth=".5">{hardware}</g>
    <path d="M33.4 56.6H46.6M38.5 66H41.5" stroke="#fff" strokeOpacity=".85" strokeWidth=".6" />
    <path d="M32.5 61H47.5" stroke="#45433a" strokeOpacity=".28" strokeWidth=".6" />
    <path d="M44.6 76.6 45.4 81.4" stroke="#45433a" strokeOpacity=".55" strokeWidth=".6" strokeLinecap="round" />
  </svg>;
}
