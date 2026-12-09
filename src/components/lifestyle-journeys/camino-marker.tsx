import m from "./camino-marker.module.css";

/*
 * A Camino de Santiago waymarker (mojón) for the Best Idea chapter, drawn in the Bookshelf's language and seen almost
 * straight on: one tapered concrete face (a trapezium, narrower at the top), with only a sliver of the cap showing from
 * the slightly raised viewpoint and no side face. Light comes from the front left: the face shades from left to right,
 * the left arris catches the light and the right one turns away, and the cast shadow falls back and to the right. The
 * face carries the blue glazed tile with the yellow scallop (rays converging to the left), a blank brass plaque and a
 * hand-painted yellow arrow; moss gathers at the foot. Decorative only, with no text. Positioned by .caminoSpot in
 * spain.module.css; the SVG's units are the marker's cqw (viewBox 100 × 200), matching the CSS overlays below.
 * The marker stands close, so only its top half is in frame, and is drawn to hold up at that size: the fine grain is a
 * fixed-pixel texture in CSS, not scaled with the post; the scallop's rays end in rounded lobes and the plaque's rivets
 * are domed.
 */

// Post geometry in scene units (cqw). Face: 42 wide at the top, 54 at the foot; the cap is a thin sliver above it.
const face = "29,22 71,22 77,190 23,190";
const cap = "29,22 71,22 70.3,16.6 29.7,16.6";
const silhouette = "29.7,16.6 70.3,16.6 71,22 77,190 23,190 29,22";
// Rounded arrises: a lit strip down the left edge, a shaded one down the right.
const arrisLit = "29,22 30.5,22 24.6,190 23,190";
const arrisShade = "69.3,22 71,22 77,190 75.1,190";

// The scallop: rays fanning out from a hinge on the left of the tile, their outer ends on an arc, all inside the tile.
const shellPoint = [24, 50] as const;
const shellRays = Array.from({ length: 9 }, (_, i) => {
  const centre = -60 + i * 15, half = 5.6, [x, y] = shellPoint;
  const at = (angle: number, radius: number) => {
    const r = (angle * Math.PI) / 180;
    return `${(x + Math.cos(r) * radius).toFixed(2)},${(y + Math.sin(r) * radius).toFixed(2)}`;
  };
  // Rays narrow to a fine point near the hinge, swell towards the rim and end in a rounded lobe (the marker is seen close
  // up, so a faceted tip would show).
  return `M${at(centre - .6, 6)} L${at(centre - half, 46)} Q${at(centre - half * .95, 50.6)} ${at(centre, 51)} Q${at(centre + half * .95, 50.6)} ${at(centre + half, 46)} L${at(centre + .6, 6)}Z`;
});

export default function CaminoMarker() {
  return (
    <div className={m.marker} aria-hidden="true">
      <div className={m.scene}>
        <svg className={m.body} viewBox="0 0 100 200">
          <defs>
            <linearGradient id="camino-face" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#e6dfcf" />
              <stop offset=".45" stopColor="#dad1be" />
              <stop offset="1" stopColor="#c3b8a1" />
            </linearGradient>
            <linearGradient id="camino-light" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fffaf0" stopOpacity=".22" />
              <stop offset=".35" stopColor="#fffaf0" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="camino-cap" x1="0" x2="0" y1="1" y2="0">
              <stop offset="0" stopColor="#f3eee3" />
              <stop offset="1" stopColor="#ddd4c2" />
            </linearGradient>
            <linearGradient id="camino-damp" x1="0" x2="0" y1="0" y2="1">
              <stop offset=".7" stopColor="#5a4a2a" stopOpacity="0" />
              <stop offset=".93" stopColor="#5a4a2a" stopOpacity=".13" />
              <stop offset="1" stopColor="#3f4a26" stopOpacity=".3" />
            </linearGradient>
            <radialGradient id="camino-pebble" cx=".38" cy=".32" r=".7">
              <stop offset="0" stopColor="#ddd0b7" />
              <stop offset=".6" stopColor="#a8977a" />
              <stop offset="1" stopColor="#7e6d53" />
            </radialGradient>
            <clipPath id="camino-clip"><polygon points={silhouette} /></clipPath>
            {/* Broad mottling of the concrete (the fine grain is the .grain overlay in CSS). */}
            <filter id="camino-mottle" x="0" y="0" width="1" height="1">
              <feTurbulence type="fractalNoise" baseFrequency=".09 .05" numOctaves="3" seed="11" />
              <feColorMatrix values="0 0 0 0 .42  0 0 0 0 .34  0 0 0 0 .22  1.5 0 0 0 -.6" />
            </filter>
            <filter id="camino-blur" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="2.6" /></filter>
            <filter id="camino-lichen"><feGaussianBlur stdDeviation=".3" /></filter>
            <filter id="camino-soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation=".7" /></filter>
          </defs>

          {/* Shadow on the sand: a long soft cast back and to the right (away from the light), and a tight contact line. */}
          <polygon className={m.cast} points="44,189 77,190 98,180 126,173 130,180 104,191 80,193" filter="url(#camino-blur)" />
          <ellipse className={m.contact} cx="50.5" cy="190.4" rx="28" ry="1.3" filter="url(#camino-soft)" />

          <polygon points={face} fill="url(#camino-face)" />
          <polygon points={face} fill="url(#camino-light)" />
          <g clipPath="url(#camino-clip)">
            <rect className={m.mottle} x="20" y="14" width="60" height="178" filter="url(#camino-mottle)" />
          </g>
          <polygon points={arrisLit} className={m.arrisLit} />
          <polygon points={arrisShade} className={m.arrisShade} />
          <polygon points={face} fill="url(#camino-damp)" />
          <polygon points={cap} fill="url(#camino-cap)" />

          {/* Lichen on the cap. */}
          <g filter="url(#camino-lichen)">
            <ellipse cx="41" cy="19.6" rx="2.6" ry=".7" fill="#c3b25e" opacity=".5" />
            <ellipse cx="62" cy="18.4" rx="1.5" ry=".45" fill="#c98d52" opacity=".42" />
          </g>

          {/* Edges: the cap's front edge and the left arris catch the light; the right arris is a darker line. */}
          <polyline className={m.edgeLit} points="23,190 29,22 71,22" />
          <line className={m.edgeShade} x1="71" y1="22" x2="77" y2="190" />
          <polyline className={m.edgeBack} points="29,22 29.7,16.6 70.3,16.6 71,22" />

        </svg>

        {/* Fine concrete grain at a fixed pixel scale, clipped to the post. */}
        <span className={m.grain} />

        {/* In front of the grain: moss, grass and stones at the foot. */}
        <svg className={m.body} viewBox="0 0 100 200">
          {/* Moss and a few grass blades at the foot. */}
          <g className={m.moss}>
            <path className={m.mossDark} d="M26 190c.3-2.4 2-3.4 3.6-2.5.9-2.4 3.9-2.6 4.7-.4 1.4-1.1 3.3-.4 3.4 2 1.2-.5 2.3.2 2.3.9z" />
            <path d="M22.6 190c.3-1.8 1.5-2.5 2.6-1.7.7-1.3 2.4-1.1 2.8.3.8-.4 1.6.3 1.6 1.4z" />
            <path d="M46 190c.4-1.5 1.6-2.1 2.7-1.4.9-1.8 3.3-1.7 3.8.1 1.3-.7 2.7.1 2.7 1.3z" />
            <path className={m.mossDark} d="M64 190c.3-2.2 1.6-3.5 3-3.2.6-2 2.7-2.7 3.8-1.3 1-1.4 2.9-1.3 3.3.4L74.6 190z" />
            <path d="M74.6 190c.2-1.3 1.2-2 2.1-1.4.5-1 1.7-.9 1.9.3l.1 1.1z" />
          </g>
          <g className={m.blades}>
            <path d="M24.5 190c-.2-2.8-.9-5-2.2-6.6 1.8 1.4 2.8 3.6 3.1 6.6z" />
            <path d="M36.6 190c.1-2.4.8-4.4 2.1-5.6-1 1.6-1.4 3.4-1.4 5.6z" />
            <path d="M73.8 190c-.1-3 .6-5.4 2.2-7.1-1.1 2-1.5 4.2-1.3 7.1z" />
            <path d="M76.4 190c.4-2.1 1.3-3.6 2.7-4.4-1.1 1.2-1.7 2.6-1.9 4.4z" />
          </g>

          {/* Small stones on the sand beside the post. */}
          <ellipse cx="13" cy="193.2" rx="3.4" ry="1.4" className={m.pebbleShadow} />
          <ellipse cx="12.5" cy="192.2" rx="3.2" ry="1.8" fill="url(#camino-pebble)" />
          <ellipse cx="18.2" cy="194.4" rx="1.7" ry=".8" className={m.pebbleShadow} />
          <ellipse cx="18" cy="193.8" rx="1.6" ry="1" fill="url(#camino-pebble)" />
          <ellipse cx="88.4" cy="192.6" rx="2.6" ry="1.1" className={m.pebbleShadow} />
          <ellipse cx="88" cy="191.8" rx="2.4" ry="1.4" fill="url(#camino-pebble)" />
        </svg>

        <div className={m.face}>
          <span className={m.tile}>
            <svg viewBox="0 0 100 100">
              <g className={m.shell}>
                {shellRays.map((d) => <path key={d} d={d} />)}
                <ellipse cx={shellPoint[0] - 1} cy={shellPoint[1]} rx="4" ry="6" />
              </g>
            </svg>
          </span>
          <span className={m.plaque} />
          <svg className={m.arrow} viewBox="0 0 100 56">
            <defs>
              {/* A brush edge: the outline wavers a little, as hand-painted arrows do. */}
              <filter id="camino-brush" x="-5%" y="-10%" width="110%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="2" seed="3" />
                <feDisplacementMap in="SourceGraphic" scale="1.6" />
              </filter>
            </defs>
            <path filter="url(#camino-brush)" d="M6 23.5c9-1.2 26-1.8 49-1.3l-.6-14.4c.2-1.6 1.6-2.1 3-1.2L93 26.6c1.3 1 1.3 2.4 0 3.3L57.6 49.8c-1.5.9-2.9.3-2.9-1.3l.3-14.2C33 34.6 16 34 6.6 33.1c-1.9-.3-2.6-1.6-2.4-4.9.1-3.2.6-4.4 1.8-4.7z" />
          </svg>
        </div>
      </div>
    </div>
  );
}
