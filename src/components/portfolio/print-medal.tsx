import { useId } from "react";
import { placeWords, type ProjectAward } from "@/content/project-awards";

/*
 * An award seal pasted on the top-right corner of a project's frame (project-print.tsx; author requests, 14 December
 * 2026: a small medal hung over the rail, then a larger one hung on the corner, then this): a struck disc with two
 * ribbon tails crossed beneath it, notched at their ends, stuck flat over the corner. Gold for first place, silver for
 * second, bronze for third, a thick rim with a milled edge, a sunken field and the place ("1st") raised in it. Lit from
 * the front left like the rest of the wall (rim bright top left, dark bottom right; the sunken field the other way
 * round; the lettering's lower edge catching the light); it lies flat, so its shadow (project-print.css) is tight. In
 * a 64 × 104 frame: the disc centred at (32, 28), the tails crossing just under it to their notched ends at y = 100.
 * Decorative: the label's award line carries the words.
 */
const metals: Record<ProjectAward["place"], [string, string, string, string]> = {
  // light, mid, dark, lettering
  1: ["#fff1b8", "#e0b443", "#8a6414", "#4f3a0b"],
  2: ["#ffffff", "#c6c8c6", "#6f7270", "#3c3e3d"],
  3: ["#ffd2a6", "#c47a3c", "#6a3a17", "#43230b"],
};

export default function PrintMedal({ place }: { place: ProjectAward["place"] }) {
  const id = useId().replace(/:/g, "");
  const [light, mid, dark, ink] = metals[place];
  const word = placeWords[place].short;
  return <svg className="print-medal" viewBox="0 0 64 104" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}r`} x1=".15" y1=".1" x2=".85" y2=".9"><stop offset="0" stopColor={light} /><stop offset=".4" stopColor={mid} /><stop offset="1" stopColor={dark} /></linearGradient>
      <linearGradient id={`${id}f`} x1=".15" y1=".1" x2=".85" y2=".9"><stop offset="0" stopColor={dark} /><stop offset=".55" stopColor={mid} /><stop offset="1" stopColor={light} /></linearGradient>
      <radialGradient id={`${id}s`} cx=".32" cy=".26" r=".7"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
    </defs>
    {/* The tails, crossed just under the disc: the one running down to the right lies under the one running down to
        the left. Each is green with a paper-coloured centre stripe, its end cut in a V; the upper one is lit along its
        left edge and casts a fine shadow on the lower. */}
    <path d="M21.7 29.3 32.3 26.7 50.3 98.7 43.7 94.7 39.7 101.3Z" fill="#1f4636" />
    <path d="M27.0 28.0 44.7 98.9" stroke="#e9e1cc" strokeWidth="2.4" fill="none" />
    <path d="M31.7 26.7 42.3 29.3 24.3 101.3 20.3 94.7 13.7 98.7Z" transform="translate(.8 1)" fill="#0a1e15" fillOpacity=".35" />
    <path d="M31.7 26.7 42.3 29.3 24.3 101.3 20.3 94.7 13.7 98.7Z" fill="#2d5d49" />
    <path d="M37.0 28.0 19.3 98.9" stroke="#f3ecd9" strokeWidth="2.4" fill="none" />
    {/* The disc: milled rim, sunken field, raised place, a soft highlight. */}
    <circle cx="32" cy="28" r="25" fill={`url(#${id}r)`} />
    <circle cx="32" cy="28" r="23.5" fill="none" stroke={dark} strokeOpacity=".45" strokeWidth="1.5" strokeDasharray=".9 1.1" />
    <circle cx="32" cy="28" r="24.8" fill="none" stroke={dark} strokeOpacity=".7" strokeWidth=".6" />
    <circle cx="32" cy="28" r="18.5" fill={`url(#${id}f)`} />
    <circle cx="32" cy="28" r="18.5" fill={mid} fillOpacity=".5" />
    <circle cx="32" cy="28" r="18.5" fill="none" stroke={light} strokeOpacity=".7" strokeWidth=".7" transform="translate(.5 .6)" />
    <text x="32" y="34.6" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="18" fontWeight="700" fill={light} fillOpacity=".85">{word}</text>
    <text x="32" y="33.8" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="18" fontWeight="700" fill={ink}>{word}</text>
    <circle cx="32" cy="28" r="25" fill={`url(#${id}s)`} />
  </svg>;
}
