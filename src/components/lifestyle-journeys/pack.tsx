import p from "./pack.module.css";

/*
 * The author's Camino pack (author requests, 7 December 2026), drawn after the product pictures the author supplied
 * the same day and arranged as on the walk: the pack upright and facing us, the duffel on the ground against its side.
 * Soft fabric, but keeping the rucksack's squarish shape (author requests): rounded corners and no straight sides; the
 * lid domes and droops, the body bulges gently, the pocket sags, the straps cinch the cloth into creases, and curved
 * gradients follow the bulges. The pack's lid stands just above the bench seat's front edge, and the large duffel is
 * about as long as the pack is tall (author request, 7 December 2026). In the language of the waymarker and the shelter: light from the front left, seen from just
 * above, a soft contact shadow, lightly 3D, a faint fabric weave.
 * - The Zorali Escapade, square-on: olive body and domed flap lid with the black ZORALI patch, the top grab handle, two
 *   vertical black webbing straps with side-release buckles, the charcoal lower pocket with its zip and cord pull, and
 *   slivers of the charcoal side pockets and black shoulder straps at its edges.
 * - The adidas duffel: a soft black barrel lying with its side towards us (its top and pillowy left end showing), a
 *   piped zip along the top, and its carry handles printed in white with the brand's ADIDAS and アディダス, down the
 *   side and up into a slack loop; the shoulder strap hangs from its end to its pad. No logo on the side (author
 *   request, 7 December 2026). The pack's side compression strap holds it.
 * Decorative. viewBox 372 × 190, the ground at y 187; placed by .pack in spain.module.css.
 */

const rucksackTransform = "translate(68 0) rotate(-1.5 204 187) translate(2.04 1.87) scale(.99)";

// The Escapade, front view: a fairly square rucksack with rounded corners, a soft domed flap lid.
const body = "M204 44 C202 80 199 120 198 150 C197 168 198 180 206 184 C230 188.4 280 188.4 304 184 C312 180 313 168 312 150 C311 120 308 80 306 44 Z";
const lid = "M200 50 C199 30 206 18 224 16 C240 14.6 270 14.6 286 16 C304 18 311 30 310 50 C310.6 62 312.4 72 311.4 81.4 C304 84.6 290 85.8 280 84.4 C277.6 83.4 276 82.2 275 82 C272 83.6 264 86.6 255 86.6 C246 86.6 238 83.6 235 82 C234 82.2 232.4 83.4 230 84.4 C220 85.8 206 84.6 198.6 81.4 C197.6 72 199.4 62 200 50 Z";
const pocket = "M199 124 C226 119 284 119 311 124 C313 142 314 164 310 178 C305 185.6 282 187.6 255 187.6 C228 187.6 205 185.6 200 178 C196 164 197 142 199 124 Z";
const sideL = "M201 104 C194 108 191 124 190.6 146 C190.4 164 192 178 199 183 C197 166 196.6 142 199 124 Z";
const sideR = "M309 104 C316 108 319 124 319.4 146 C319.6 164 318 178 311 183 C313 166 313.4 142 311 124 Z";
const shoulderL = "M214 36 C200 42 193 62 192 88 C191.6 100 192 108 194 114";
const shoulderR = "M296 36 C310 42 317 62 318 88 C318.4 100 318 108 316 114";
const strapL = "M235 56.6 C234.8 70 234.4 95 234.6 120 C234.8 140 235.4 156 236 170";
const strapR = "M275 56.6 C275.2 70 275.6 95 275.4 120 C275.2 140 274.6 156 274 170";
// The duffel (L): about as long as the pack is tall and two-thirds of its height across. Side panel sagging between
// its handles, the top going back to the left, the pillowy left end; its right end behind the pack's side.
const dSide = "M27 104 C26 95 33 90.6 44 91.4 C58 92.6 70 92.6 83.6 91 C100 94.6 120 98 137 97.4 C156 97 174 94 190.6 91.4 C204 93 214 96 226 95.6 C240 95.2 250 92 258 95 C264 99 266 112 266.4 128 C266.8 150 268 166 269.6 176 C270.4 184 264 188.2 252 188.4 C200 189 110 189 46 188.6 C30 188.4 20.6 186 19.6 178 C19 166 22 150 23.6 134 C24.6 122 25.4 112 27 104 Z";
const dTop = "M44 91.4 C58 92.6 70 92.6 83.6 91 C100 94.6 120 98 137 97.4 C156 97 174 94 190.6 91.4 C204 93 214 96 226 95.6 C240 95.2 250 92 258 95 C252 84 244 80 234 79.4 C214 78 196 82.4 184 81.6 C160 80 140 83.6 120 83 C96 82.4 70 79 40 78.6 C35.6 82 37 88 44 91.4 Z";
const dEnd = "M40 78.6 C28 78.4 19 86 17 100 C14.6 122 13.6 148 14 166 C14.4 178 16.4 184.6 20 186.6 C19.6 176 19.6 166 21 152 C22.6 136 25 118 27 104 C26 95 33 90.6 44 91.4 C37 88 35.6 82 40 78.6 Z";
const handle = "M80.8 188.6 C82.1 160 82.9 124 83.6 91 M191.8 188.6 C191.3 160 191.1 124 190.6 91.4";
const handleLoop = "M83.6 91 C92 111 178 112 190.6 91.4";
const handleFar = "M74 84.6 C100 79.6 160 80 184 83.6";
const dStrap = "M19 112 C10 128 6 150 7 170 C7.6 180 9 185 13 187";

export default function Pack({ className }: { className?: string }) {
  return (
    <span className={`${p.pack} ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 372 190">
        <defs>
          {/* Curved shading that follows each bulge, lit from the front left. */}
          <radialGradient id="pk-lid" cx=".36" cy=".3" r=".8">
            <stop offset="0" stopColor="#566838" /><stop offset=".55" stopColor="#46562e" /><stop offset="1" stopColor="#303c21" />
          </radialGradient>
          <radialGradient id="pk-body" cx=".34" cy=".35" r=".82">
            <stop offset="0" stopColor="#4f6134" /><stop offset=".6" stopColor="#41512b" /><stop offset="1" stopColor="#2d391f" />
          </radialGradient>
          <radialGradient id="pk-pocket" cx=".34" cy=".3" r=".82">
            <stop offset="0" stopColor="#535a5d" /><stop offset=".6" stopColor="#42484b" /><stop offset="1" stopColor="#2d3234" />
          </radialGradient>
          <linearGradient id="pk-sideL" x1="0" x2="1">
            <stop offset="0" stopColor="#3a3f41" /><stop offset="1" stopColor="#555c5e" />
          </linearGradient>
          <linearGradient id="pk-sideR" x1="0" x2="1">
            <stop offset="0" stopColor="#3b4042" /><stop offset="1" stopColor="#25292a" />
          </linearGradient>
          <radialGradient id="pk-dside" cx=".3" cy=".22" r=".95">
            <stop offset="0" stopColor="#3b3d41" /><stop offset=".5" stopColor="#252729" /><stop offset="1" stopColor="#111213" />
          </radialGradient>
          <linearGradient id="pk-dtop" x1="0" x2="1">
            <stop offset="0" stopColor="#4c4f54" /><stop offset="1" stopColor="#34363a" />
          </linearGradient>
          <radialGradient id="pk-dend" cx=".45" cy=".35" r=".8">
            <stop offset="0" stopColor="#474a4f" /><stop offset="1" stopColor="#28292c" />
          </radialGradient>
          <filter id="pk-weave" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".9 .5" numOctaves="2" seed="7" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.8 1" />
          </filter>
          <filter id="pk-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.3" /></filter>
          <filter id="pk-blur" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="3" /></filter>
          <filter id="pk-tight" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="1.2" /></filter>
          <clipPath id="pk-bags"><path d={body} transform={rucksackTransform} /><path d={lid} transform={rucksackTransform} /><path d={pocket} transform={rucksackTransform} /><path d={sideL} transform={rucksackTransform} /><path d={sideR} transform={rucksackTransform} /><path d={dSide} /><path d={dTop} /><path d={dEnd} /></clipPath>
          <clipPath id="pk-dclip"><path d={dSide} /></clipPath>
          <clipPath id="pk-endclip"><path d={dEnd} /></clipPath>
          <clipPath id="pk-lidclip"><path d={lid} /></clipPath>
          <clipPath id="pk-bodyclip"><path d={body} /></clipPath>
          <clipPath id="pk-pocketclip"><path d={pocket} /></clipPath>
          <path id="pk-loop" d={handleLoop} />
        </defs>

        {/* Shadows: a soft cast shadow falling back and to the right, then tight contact under each bag. */}
        <ellipse cx="210" cy="186" rx="182" ry="7" fill="#00000038" filter="url(#pk-blur)" />
        <ellipse cx="144" cy="188" rx="128" ry="2.8" fill="#00000048" filter="url(#pk-tight)" />
        <ellipse cx="320" cy="187" rx="56" ry="2.6" fill="#00000048" filter="url(#pk-tight)" />

        {/* The duffel: a soft, partly filled bag; lopsided pillowy end, sagging top, the side spreading at its base. */}
        <path d={dEnd} fill="url(#pk-dend)" />
        <path d={dTop} fill="url(#pk-dtop)" />
        <path d={dSide} fill="url(#pk-dside)" />
        {/* The far carry handle, fallen back flat across the top panel. */}
        <path d={handleFar} fill="none" stroke="#000" strokeOpacity=".4" strokeWidth="6.4" filter="url(#pk-soft)" transform="translate(.8 1.2)" />
        <path d={handleFar} fill="none" stroke="#0e0f10" strokeWidth="5.6" strokeLinecap="butt" />
        <path d={handleFar} fill="none" stroke="#f2f1ec" strokeOpacity=".22" strokeWidth="2.2" strokeLinecap="butt" strokeDasharray=".8 .7 .8 .7 1.2 .7 .8 9" />
        {/* Soft, partly filled: uneven lumps of contents, the sag under the top, the base spread on the ground. */}
        <g clipPath="url(#pk-dclip)">
          <g filter="url(#pk-blur)">
            <ellipse cx="58" cy="128" rx="26" ry="20" fill="#fff" opacity=".07" />
            <ellipse cx="158" cy="132" rx="32" ry="22" fill="#fff" opacity=".05" />
            <ellipse cx="228" cy="146" rx="20" ry="18" fill="#fff" opacity=".035" />
            <ellipse cx="108" cy="146" rx="14" ry="30" fill="#000" opacity=".22" />
            <ellipse cx="137" cy="104" rx="44" ry="7" fill="#000" opacity=".3" />
            <ellipse cx="200" cy="150" rx="10" ry="26" fill="#000" opacity=".16" />
            <ellipse cx="146" cy="186" rx="126" ry="6" fill="#000" opacity=".4" />
          </g>
          <g fill="none" filter="url(#pk-soft)" strokeLinecap="round">
            {/* Tension wrinkles from the handle anchors and where it leans on the pack. */}
            <path d="M83.6 94 C80 104 75 112 68 120 M84 94 C90 102 96 108 104 112 M190.6 94 C186 104 180 110 172 116 M191 94 C196 102 202 108 210 114 M256 100 C250 112 244 122 236 130 M260 116 C254 128 248 138 242 146" stroke="#000" strokeOpacity=".32" strokeWidth="2" />
            <path d="M82 96 C78 106 73 114 66 122 M189 96 C184 106 178 112 170 118 M254 102 C248 114 242 124 234 132" stroke="#9a9ea4" strokeOpacity=".09" strokeWidth="1.8" transform="translate(-1.4 -.6)" />
            {/* Compression folds near the ends. */}
            <path d="M36 108 C31 128 31 156 37 180 M48 118 C45 136 45 158 49 176 M244 112 C249 132 250 158 246 180" stroke="#000" strokeOpacity=".22" strokeWidth="2.6" />
            <path d="M33 110 C28 130 28 156 34 178" stroke="#9a9ea4" strokeOpacity=".08" strokeWidth="2.4" />
            {/* The base bulging out on the ground, a soft lit rim at its left. */}
            <path d="M24 176 C40 184 80 185 120 185.4" stroke="#9a9ea4" strokeOpacity=".08" strokeWidth="2" />
          </g>
        </g>
        <g fill="none" filter="url(#pk-soft)" clipPath="url(#pk-endclip)">
          <path d="M22 110 C18 130 18 156 21 176 M30 86 C24 96 21 106 20 116" stroke="#000" strokeOpacity=".3" strokeWidth="2" />
        </g>
        {/* Soft piped seams, and the zip along the top following the sag. */}
        <path d="M44 91.4 C58 92.6 70 92.6 83.6 91 C100 94.6 120 98 137 97.4 C156 97 174 94 190.6 91.4 C204 93 214 96 226 95.6 C240 95.2 250 92 258 95" fill="none" stroke="#5d6066" strokeOpacity=".4" strokeWidth=".9" filter="url(#pk-tight)" />
        <path d="M27 104 C26 95 33 90.6 44 91.4" fill="none" stroke="#6d7076" strokeOpacity=".35" strokeWidth=".9" filter="url(#pk-tight)" />
        <path d="M38 85 C60 86.6 72 86 84 85 C104 88.6 122 91 137 90.4 C156 90 172 88 190 85.4 C206 87 216 89.4 228 88.6 C240 88 248 86.6 256 89" fill="none" stroke="#0b0b0c" strokeWidth="1.5" />
        <path d="M38 85 C60 86.6 72 86 84 85 C104 88.6 122 91 137 90.4 C156 90 172 88 190 85.4 C206 87 216 89.4 228 88.6 C240 88 248 86.6 256 89" fill="none" stroke="#5e6167" strokeWidth=".55" strokeDasharray=".5 .5" />
        <rect x="32" y="83.2" width="6" height="3.2" rx=".9" fill="#2d2f33" transform="rotate(8 35 84.8)" />
                {/* The near carry handle: flat printed webbing up the side panel, its slack loop fallen forward over it. */}
        <g fill="none" strokeLinecap="butt">
          <path d={`${handle} ${handleLoop}`} stroke="#000" strokeOpacity=".45" strokeWidth="7.4" filter="url(#pk-soft)" transform="translate(.9 1.2)" />
          <path d={handle} stroke="#0e0f10" strokeWidth="6.4" />
          <path d={handle} stroke="#fff" strokeOpacity=".13" strokeWidth=".6" transform="translate(-2.7 0)" />
          <path d={handleLoop} stroke="#0e0f10" strokeWidth="6.4" />
          <path d={handleLoop} stroke="#fff" strokeOpacity=".13" strokeWidth=".6" transform="translate(0 -2.7)" />
        </g>
        <g fill="#f1efe9" fontFamily="Helvetica, Arial, sans-serif" fontWeight="700" fontSize="4.8" letterSpacing=".6">
          <text transform="translate(84.6 183) rotate(-90)">アディダス</text>
          <text transform="translate(193.3 183) rotate(-90)">ADIDAS</text>
          <text fontSize="4.2" letterSpacing=".5" dy="1.5"><textPath href="#pk-loop" startOffset="24%">ADIDAS アディダス</textPath></text>
        </g>
        {/* Its shoulder strap, from the clip on the end down to the pad on the ground. */}
        <path d={dStrap} fill="none" stroke="#111213" strokeWidth="4.6" strokeLinecap="round" />
        <rect x="16.4" y="108" width="5" height="6" rx="1" fill="#55585e" />
        <rect x="0" y="182.4" width="32" height="7" rx="3.5" fill="#18191b" />
        <path d="M2 183.8 C10 183.2 22 183.2 30 183.8" fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth=".6" />
        {/* The pack's side compression strap, round the duffel near the pack. */}
        <path d="M241 105 C234 109 230 116 229.4 124 C229 146 230 166 231.4 187" fill="none" stroke="#111213" strokeWidth="4.8" />
        <path d="M239.6 104 C232.6 108.4 228.6 115.4 228 123.6 C227.6 146 228.6 166 230 187" fill="none" stroke="#fff" strokeOpacity=".09" strokeWidth=".6" />
        <g fill="none" filter="url(#pk-soft)" clipPath="url(#pk-dclip)">
          <path d="M223 98 C221 120 221.6 160 224 184 M236 98 C237 120 237 160 236.6 184" stroke="#000" strokeOpacity=".35" strokeWidth="2.2" />
        </g>

        <path d="M240 96 C236 120 236 160 240 186" fill="none" stroke="#000" strokeOpacity=".45" strokeWidth="6" filter="url(#pk-blur)" clipPath="url(#pk-dclip)" />
        {/* The Escapade, leaning about 1.5° towards the duffel (author request, 7 December 2026; reduced from 5° the same day), pivoting on its
            bottom-left corner so its base stays on the ground, and scaled by 1% so its top stays no higher. */}
        <g transform={rucksackTransform}>
        {/* The Escapade: shoulder straps and side pockets at its edges, behind the body. */}
        <g fill="none" strokeLinecap="round">
          <path d={shoulderL} stroke="#141517" strokeWidth="9.6" />
          <path d={shoulderR} stroke="#111213" strokeWidth="9.6" />
          <path d={shoulderL} stroke="#fff" strokeOpacity=".08" strokeWidth="2.2" transform="translate(-2.2 0)" />
        </g>
        <path d={sideL} fill="url(#pk-sideL)" />
        <path d={sideR} fill="url(#pk-sideR)" />
        <path d={body} fill="url(#pk-body)" />
        {/* The body pinched in by the straps, under the lid. */}
        <g clipPath="url(#pk-bodyclip)" fill="none" filter="url(#pk-soft)" strokeLinecap="round">
          <path d="M235 98 C230 106 226 112 224 120 M275 98 C280 106 284 112 286 120 M240 100 C248 105 262 105 270 100" stroke="#1d2513" strokeOpacity=".45" strokeWidth="2.2" />
          <path d="M210 92 C207 102 205 112 205 120" stroke="#9fb07a" strokeOpacity=".16" strokeWidth="3.2" />
        </g>

        {/* The charcoal lower pocket: bulging and sagging, its bound top, the zip with its cord pull. */}
        <path d={pocket} fill="url(#pk-pocket)" />
        <g clipPath="url(#pk-pocketclip)" fill="none" filter="url(#pk-soft)" strokeLinecap="round">
          <path d="M202 181 C226 186 284 186 308 181" stroke="#000" strokeOpacity=".35" strokeWidth="5" />
          <path d="M222 146 C218 158 218 170 222 180 M288 146 C292 158 292 170 288 180" stroke="#1d2123" strokeOpacity=".35" strokeWidth="2.4" />
          <path d="M208 129 C224 125 240 124 254 124.4" stroke="#c4cbcd" strokeOpacity=".16" strokeWidth="3.2" />
        </g>
        <path d="M199 124 C226 119 284 119 311 124" fill="none" stroke="#2a2f31" strokeWidth="1.7" />
        <path d="M199.4 126.6 C226 121.6 284 121.6 310.6 126.6" fill="none" stroke="#c9cfcf" strokeOpacity=".25" strokeWidth=".5" strokeDasharray="1.1 .9" />
        <path d="M204 142 C230 136.6 280 136.6 306 142" fill="none" stroke="#1d2021" strokeWidth="1.7" />
        <path d="M204 142 C230 136.6 280 136.6 306 142" fill="none" stroke="#5d6365" strokeWidth=".6" strokeDasharray=".45 .45" />
        <path d="M206 141.6 C204 147 204.6 153 207 157" fill="none" stroke="#151617" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M206 141.6 C204 147 204.6 153 207 157" fill="none" stroke="#f2f2ee" strokeWidth="1.5" strokeDasharray=".01 3.4" strokeLinecap="round" />

        {/* The grab handle on top, behind the lid, and the zip along the top between lid and back. */}
        <path d="M245 18 C246 7.6 264 7.6 265 18" fill="none" stroke="#121314" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M246.6 16 C247.4 10 262.6 10 263.4 16" fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth=".6" />
        {/* The domed lid, drooping over the body, gathered where the straps cinch its hem. */}
        <path d="M199 83 C214 85 236 90 255 89 C274 90 296 85 311 83 L311 89 C296 91 274 95 255 94 C236 95 214 91 199 89 Z" fill="#000" opacity=".3" filter="url(#pk-soft)" />
        <path d={lid} fill="url(#pk-lid)" />
        <g clipPath="url(#pk-lidclip)" fill="none" filter="url(#pk-soft)" strokeLinecap="round">
          <path d="M235 82 C232 74 228 68 222 64 M235 82 C237 74 240 69 244 66 M275 82 C273 74 270 69 266 66 M275 82 C278 74 282 68 288 64 M255 86 C254 80 254 74 255 68" stroke="#1e2713" strokeOpacity=".4" strokeWidth="1.9" />
          <path d="M212 26 C222 21 236 19 252 18.6" stroke="#b9c890" strokeOpacity=".22" strokeWidth="3.6" />
          <path d="M202 52 C202 62 202.6 72 204 79" stroke="#b9c890" strokeOpacity=".14" strokeWidth="2.8" />
        </g>
        <path d="M202.4 50 C202 33 208 22.4 225 20.6 C240 19.2 270 19.2 285 20.6 C302 22.4 308 33 307.6 50" fill="none" stroke="#c7d3a0" strokeOpacity=".28" strokeWidth=".5" strokeDasharray="1.1 .9" />
        <path d="M200.6 78.6 C208 81.4 220 82.4 230 81.4 M280 81.4 C290 82.4 302 81.4 309.4 78.6" fill="none" stroke="#c7d3a0" strokeOpacity=".25" strokeWidth=".5" strokeDasharray="1.1 .9" />
        <path d="M198.6 81.4 C206 84.6 220 85.8 230 84.4 C232.4 83.4 234 82.2 235 82 C238 83.6 246 86.6 255 86.6 C264 86.6 272 83.6 275 82 C276 82.2 277.6 83.4 280 84.4 C290 85.8 304 84.6 311.4 81.4" fill="none" stroke="#2b3519" strokeWidth="1" />
        <path d="M205 22.4 C222 17.6 288 17.6 305 22.4" fill="none" stroke="#1a1d14" strokeWidth="1.6" />
        <path d="M205 22.4 C222 17.6 288 17.6 305 22.4" fill="none" stroke="#5a5f52" strokeWidth=".6" strokeDasharray=".45 .45" />
        <path d="M206 23 C203.6 26 203 30 204 33.6" fill="none" stroke="#141517" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M206 23 C203.6 26 203 30 204 33.6" fill="none" stroke="#f2f2ee" strokeWidth="1.3" strokeDasharray=".01 3" strokeLinecap="round" />
        {/* The ZORALI patch, on the lid's front face above the straps. */}
        <g transform="translate(255 39) scale(1.1)">
          <rect x="-11" y="-5" width="22" height="10" rx="1" fill="#141516" />
          <path d="M-5 -1.6 L-2.6 -3.4 L-1 -2.2 L1 -3.8 L4 -1.4" fill="none" stroke="#e9e9e4" strokeWidth=".45" />
          <text x="0" y="3.1" textAnchor="middle" fontFamily="Helvetica, Arial, sans-serif" fontWeight="700" fontSize="2.9" letterSpacing=".7" fill="#e9e9e4">ZORALI</text>
        </g>
        {/* The two front straps, from under the lid's band down onto the body, with side-release buckles at the hem. */}
        <g fill="none">
          <path d={strapL} stroke="#111213" strokeWidth="5.8" />
          <path d={strapR} stroke="#111213" strokeWidth="5.8" />
          <path d={strapL} stroke="#fff" strokeOpacity=".09" strokeWidth=".7" transform="translate(-2 0)" />
          <path d={strapR} stroke="#fff" strokeOpacity=".09" strokeWidth=".7" transform="translate(-2 0)" />
        </g>
        {/* The band across the lid's front below the patch: the straps come out from under its lower edge. Its edge
            casts a soft shadow onto the band and the straps; stitching runs along it. */}
        <g clipPath="url(#pk-lidclip)" fill="none">
          <path d="M198 57.6 C230 60.6 280 60.6 312 57.6" stroke="#141b0c" strokeOpacity=".55" strokeWidth="2.6" filter="url(#pk-soft)" />
          <path d="M198 55.8 C230 58.8 280 58.8 312 55.8" stroke="#26301a" strokeWidth="1" />
          <path d="M198 54.8 C230 57.8 280 57.8 312 54.8" stroke="#a7b77e" strokeOpacity=".25" strokeWidth=".5" />
          <path d="M198 53.2 C230 56.2 280 56.2 312 53.2" stroke="#c7d3a0" strokeOpacity=".28" strokeWidth=".5" strokeDasharray="1.1 .9" />
        </g>
        <g fill="#16171a" transform="translate(0 4)">
          <path d="M229.8 76.6 H240.2 C240.8 76.6 241 77 241 77.6 L240.4 85 C240.4 85.6 240 86 239.4 86 H230.6 C230 86 229.6 85.6 229.6 85 L229 77.6 C229 77 229.2 76.6 229.8 76.6 Z" />
          <path d="M231.4 86 H238.6 L238 93.4 C238 94.2 237.4 94.8 236.6 94.8 H233.4 C232.6 94.8 232 94.2 232 93.4 Z" />
          <path d="M269.8 76.6 H280.2 C280.8 76.6 281 77 281 77.6 L280.4 85 C280.4 85.6 280 86 279.4 86 H270.6 C270 86 269.6 85.6 269.6 85 L269 77.6 C269 77 269.2 76.6 269.8 76.6 Z" />
          <path d="M271.4 86 H278.6 L278 93.4 C278 94.2 277.4 94.8 276.6 94.8 H273.4 C272.6 94.8 272 94.2 272 93.4 Z" />
        </g>
        <path transform="translate(0 4)" d="M230.6 78 H239.4 M270.6 78 H279.4" stroke="#55585d" strokeWidth=".7" />
        <path transform="translate(0 4)" d="M232.6 80.4 V84 M235 80.4 V84 M237.4 80.4 V84 M272.6 80.4 V84 M275 80.4 V84 M277.4 80.4 V84" stroke="#2f3135" strokeWidth="1" />
        <path transform="translate(0 4)" d="M233.4 88 V92.6 M236.6 88 V92.6 M273.4 88 V92.6 M276.6 88 V92.6" stroke="#46494e" strokeWidth=".5" />
        </g>

        {/* Faint fabric weave over both bags. */}
        <g clipPath="url(#pk-bags)">
          <rect x="10" y="5" width="386" height="185" filter="url(#pk-weave)" opacity=".1" />
        </g>
      </svg>
    </span>
  );
}
