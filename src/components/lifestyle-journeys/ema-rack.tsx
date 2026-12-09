import type { CSSProperties } from "react";
import { Photo, type Shot } from "./scene";
import r from "./ema-rack.module.css";

/*
 * An ema-kake: the wooden rack where shrine visitors hang votive plaques. Two square posts stand on
 * natural stones and carry a head beam and a small gabled copper roof. Crossbars (nuki) pass through the
 * posts and are locked with wedges; a low tie beam stiffens the foot. Every plaque is the same pentagonal
 * ema with the same thickness, hung by a cord threaded through its hole and knotted, the loop thrown over
 * a bar. Each bar carries a front row and, peeking between their peaks, a back row hung a little higher.
 *
 * Four plaques carry the author's photos in one shared window (real links for the photo viewer); the
 * rest are plain wood. Nothing is written or painted on them. Phones
 * show two bars of three, with all four photos.
 *
 * Performance: the frame and each plaque are drawn once, on the server, as a static SVG image (shadow
 * included), so the page carries a handful of elements rather than hundreds of SVG nodes; only the
 * plaques' transforms change while they settle.
 *
 * Geometry: the frame's units are the rack's cqi (viewBox width 100); plaques are drawn in their own
 * units (150 across) and placed by CSS from the same numbers, passed down as custom properties.
 */

type Layout = { W: number; tier: number; bars: number };
const BAR0 = 16; // top of the first bar, cqi
const DESK: Layout = { W: 20, tier: 22, bars: 3 };
const PHONE: Layout = { W: 26, tier: 28.5, bars: 2 };

// One plaque, in plaque units (150 across): peak, shoulders and base; the hole; the photo window.
const PEAK = 2, SHOULDER = 34, BASE = 112, HOLE = 16;
const WIN = { x: 12, y: 42, w: 126, h: 60 };
const DROP = 46 + BASE; // the longest cord plus the board, for sizing the frame
// Each plaque image has a margin for the board's thickness and its shadow.
const PAD = { left: 4, right: 14, bottom: 12 };
const IMG_W = 150 + PAD.left + PAD.right;

type Plaque = {
  bar: number;
  x: number; // centre, cqi
  back?: boolean;
  photo?: number; // index into the photos prop
  cord: number; // bar top to peak, plaque units
  tilt?: number; // resting tilt in degrees (plain plaques only: photo plaques hang square)
  tone: 0 | 1 | 2 | 3;
  white?: boolean; // white cord rather than red
  phone?: [bar: number, x: number];
};

const FRONT = [22, 40.7, 59.3, 78];
const BACK = [31.3, 50, 68.7];
const plaques: Plaque[] = [
  // back rows first, so the front rows hang over them
  { bar: 0, x: BACK[0], back: true, cord: 27, tilt: 1.4, tone: 3, phone: [0, 37.5] },
  { bar: 0, x: BACK[1], back: true, cord: 24, tilt: -2, tone: 0, white: true },
  { bar: 0, x: BACK[2], back: true, cord: 28, tilt: 2.2, tone: 2, phone: [0, 62.5] },
  { bar: 1, x: BACK[0], back: true, cord: 25, tilt: -1.6, tone: 1, phone: [1, 37.5] },
  { bar: 1, x: BACK[1], back: true, cord: 29, tilt: 1.8, tone: 3 },
  { bar: 1, x: BACK[2], back: true, cord: 24, tilt: -2.4, tone: 0, phone: [1, 62.5] },
  { bar: 2, x: BACK[0], back: true, cord: 28, tilt: 2, tone: 2, white: true },
  { bar: 2, x: BACK[1], back: true, cord: 25, tilt: -1.2, tone: 1 },
  { bar: 2, x: BACK[2], back: true, cord: 27, tilt: 1.5, tone: 0 },
  // front rows
  { bar: 0, x: FRONT[0] - .4, cord: 42, tilt: -1.8, tone: 1 },
  { bar: 0, x: FRONT[1], cord: 38, tilt: 1.4, tone: 2, white: true, phone: [0, 50] },
  { bar: 0, x: FRONT[2], photo: 0, cord: 40, tone: 0, phone: [0, 25] },
  { bar: 0, x: FRONT[3] + .3, cord: 44, tilt: 2, tone: 3 },
  { bar: 1, x: FRONT[0], photo: 1, cord: 39, tone: 2, phone: [0, 75] },
  { bar: 1, x: FRONT[1] + .3, cord: 45, tilt: -1.6, tone: 0 },
  { bar: 1, x: FRONT[2] - .3, cord: 40, tilt: 1.8, tone: 1, phone: [1, 50] },
  { bar: 1, x: FRONT[3], photo: 2, cord: 42, tone: 3, white: true, phone: [1, 25] },
  { bar: 2, x: FRONT[0] - .3, cord: 40, tilt: 1.2, tone: 3 },
  { bar: 2, x: FRONT[1], photo: 3, cord: 43, tone: 1, phone: [1, 75] },
  { bar: 2, x: FRONT[2], cord: 46, tilt: -2.2, tone: 2, white: true },
  { bar: 2, x: FRONT[3] + .4, cord: 39, tilt: -1, tone: 0 },
];

const svg = (viewBox: string, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'>${body}</svg>`)}")`;

// Wood: front face gradient, lit top faces, shaded right edge; one set per tone.
const wood = [["#efdcb5", "#d8b98a", "#f2dfbd", "#9b7a52"], ["#e8cb9b", "#c89f6c", "#ecd3a8", "#94704a"], ["#e0caa5", "#bea47e", "#e6d2b0", "#8c7556"], ["#d9b98b", "#b28c5c", "#dcc09a", "#86663f"]];

function boardImage(plaque: Plaque, index: number) {
  const { cord, tone } = plaque;
  const [faceA, faceB, top, side] = wood[tone];
  const [cordDark, cordLight] = plaque.white ? ["#d6cfc0", "#fbf8f0"] : ["#a3352b", "#d0594a"];
  const face = `M0 ${SHOULDER}L75 ${PEAK}L150 ${SHOULDER}L150 ${BASE}L0 ${BASE}Z`;
  const t = 1.6, d = 2.8; // board thickness seen from just above and to the left: the back sits up and right
  const g = (index * 7) % 11; // shifts the grain so no two plaques match
  const frame = plaque.photo !== undefined ? `<rect x='${WIN.x - 3}' y='${WIN.y - 3}' width='${WIN.w + 6}' height='${WIN.h + 6}' fill='none' stroke='#4a2f1b' stroke-width='1' opacity='.4'/>` : "";
  const body = `<defs><linearGradient id='f' x1='0' y1='0' x2='.9' y2='1'><stop offset='0' stop-color='${faceA}'/><stop offset='1' stop-color='${faceB}'/></linearGradient>`
    + `<filter id='s' x='-10%' y='-10%' width='130%' height='130%'><feDropShadow dx='3' dy='5' stdDeviation='3' flood-color='#2a1a0c' flood-opacity='.28'/></filter></defs>`
    // the strand that runs behind the board from the back of the hole
    + `<path d='M75 -8Q78 -3 77 ${PEAK + 1}' stroke='${cordDark}' stroke-width='2' fill='none'/>`
    + `<g filter='url(#s)'>`
    + `<path d='M0 ${SHOULDER}L75 ${PEAK}L${75 + t} ${PEAK - d}L${t} ${SHOULDER - d}Z' fill='${top}'/>`
    + `<path d='M75 ${PEAK}L150 ${SHOULDER}L${150 + t} ${SHOULDER - d}L${75 + t} ${PEAK - d}Z' fill='${top}' opacity='.85'/>`
    + `<path d='M150 ${SHOULDER}L${150 + t} ${SHOULDER - d}L${150 + t} ${BASE - d}L150 ${BASE}Z' fill='${side}'/>`
    + `<path d='${face}' fill='url(#f)'/></g>`
    + `<g stroke='#7a5432' fill='none' stroke-width='.7' opacity='.12'><path d='M2 ${44 + g}C40 ${41 + g} 90 ${48 + g} 148 ${43 + g}'/><path d='M2 ${70 + g / 2}C55 ${74 + g / 2} 100 ${66 + g / 2} 148 ${71 + g / 2}'/><path d='M2 ${94 - g / 2}C45 ${90 - g / 2} 110 ${97 - g / 2} 148 ${92 - g / 2}'/></g>`
    + (plaque.back ? `<path d='${face}' fill='#3a2410' opacity='.1'/>` : "")
    + frame
    // chamfered edges: lit on the left and the left slope, shaded on the right slope, right and base
    + `<path d='M.7 ${BASE - .5}L.7 ${SHOULDER + .3}L75 ${PEAK + .8}' stroke='#fff8e8' stroke-width='1.1' fill='none' opacity='.55'/>`
    + `<path d='M75 ${PEAK + .8}L149.3 ${SHOULDER + .3}L149.3 ${BASE - .5}L.7 ${BASE - .5}' stroke='#3d2814' stroke-width='.9' fill='none' opacity='.25'/>`
    + `<circle cx='75' cy='${HOLE}' r='2.7' fill='#2c1d10'/>`
    // the cord: out of the hole, knotted above the peak, the loop thrown over the bar
    + `<g stroke='${cordDark}' fill='none' stroke-linecap='round'><path d='M75 ${HOLE - 1}C72.5 8 72.6 -2 75 -8' stroke-width='2'/><path d='M73.6 -9L70.4 ${-cord + 1}M76.4 -9L79.6 ${-cord + 1}M70 ${-cord + .8}Q75 ${-cord - 2.2} 80 ${-cord + .8}' stroke-width='1.9'/><path d='M74 -8.5C71.5 -6 70 -3 69.5 0M76 -8.5C78 -6.5 79 -4 79.5 -1' stroke-width='1.3'/></g>`
    + `<path d='M73.2 -10L70.2 ${-cord + 2}' stroke='${cordLight}' stroke-width='.55' opacity='.7'/>`
    + `<ellipse cx='75' cy='-8.6' rx='3' ry='2.4' fill='${cordDark}'/>`;
  return svg(`${-PAD.left} ${-cord} ${IMG_W} ${cord + BASE + PAD.bottom}`, body);
}

function frameHeight({ W, tier, bars }: Layout) {
  return BAR0 + (bars - 1) * tier + (W * DROP) / 150 + 2.6 + 7 + 5;
}

function frameImage(layout: Layout) {
  const { W, tier, bars } = layout;
  const lowest = BAR0 + (bars - 1) * tier + (W * DROP) / 150;
  const sill = lowest + 2.6;
  const ground = sill + 7;
  const posts = [8, 88];
  const beams = [...Array.from({ length: bars }, (_, bar) => ({ y: BAR0 + bar * tier, h: 2.4, x0: 3, x1: 97, wedge: true })), { y: sill, h: 2.8, x0: 5.5, x1: 94.5, wedge: false }];
  const defs = `<defs>`
    + `<linearGradient id='post' x1='0' x2='1'><stop offset='0' stop-color='#b08d63'/><stop offset='.45' stop-color='#957249'/><stop offset='1' stop-color='#6d5135'/></linearGradient>`
    + `<linearGradient id='bar' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#a8845a'/><stop offset='.7' stop-color='#8a6943'/><stop offset='1' stop-color='#5f452c'/></linearGradient>`
    + `<linearGradient id='cast' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-opacity='.2'/><stop offset='1' stop-opacity='0'/></linearGradient>`
    + `<radialGradient id='ground'><stop offset='0' stop-opacity='.22'/><stop offset='1' stop-opacity='0'/></radialGradient>`
    + `<radialGradient id='stone' cx='.32' cy='.2' r='.9'><stop offset='0' stop-color='#d4cfc3'/><stop offset='.55' stop-color='#a9a293'/><stop offset='1' stop-color='#7b7464'/></radialGradient>`
    + `<linearGradient id='copper' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#86ab9a'/><stop offset='1' stop-color='#68907f'/></linearGradient>`
    + `<linearGradient id='light' x1='0' x2='1'><stop offset='0' stop-color='#fff' stop-opacity='.12'/><stop offset='.45' stop-color='#fff' stop-opacity='0'/><stop offset='1' stop-opacity='.14'/></linearGradient>`
    + `<pattern id='seams' width='4.6' height='10' patternUnits='userSpaceOnUse'><rect x='0' width='.22' height='10' fill='#c4dccf' opacity='.5'/><rect x='.25' width='.2' height='10' fill='#33574a' opacity='.45'/></pattern>`
    + `<pattern id='rafters' width='4.2' height='2' patternUnits='userSpaceOnUse' x='1.6'><rect width='1.6' height='1.1' y='.15' rx='.15' fill='#a7835a'/></pattern>`
    + `</defs>`;
  let body = defs + `<ellipse cx='54' cy='${ground + 1.6}' rx='50' ry='2.6' fill='url(#ground)'/>`;
  // stones first, so the posts sit into them
  for (const x of posts) {
    const c = x + 2;
    body += `<path d='M${c - 5.4} ${ground + 3.3}C${c - 6} ${ground + .3} ${c - 3.3} ${ground - 1.3} ${c + .2} ${ground - 1.2}C${c + 3.7} ${ground - 1.1} ${c + 6.1} ${ground} ${c + 5.7} ${ground + 3}C${c + 5.3} ${ground + 4.4} ${c - 4.9} ${ground + 4.7} ${c - 5.4} ${ground + 3.3}Z' fill='url(#stone)'/>`
      + `<ellipse cx='${c + .4}' cy='${ground - .1}' rx='2.6' ry='.55' fill='#2a2018' opacity='.4'/>`
      + `<rect x='${x}' y='12' width='4' height='${ground - 12.2}' fill='url(#post)'/>`
      + `<path d='M${x + .12} 13V${ground}' stroke='#f4dcb8' stroke-width='.16' opacity='.5'/>`;
  }
  body += `<rect x='6' y='13' width='88' height='3' fill='url(#cast)'/>`;
  for (const { y, h, x0, x1, wedge } of beams) {
    body += `<rect x='${x0 + 1}' y='${y + h}' width='${x1 - x0}' height='1.6' fill='url(#cast)'/>`
      + `<rect x='${x0}' y='${y}' width='${x1 - x0}' height='.7' fill='#dcbd91'/>`
      + `<rect x='${x0}' y='${y + .7}' width='${x1 - x0}' height='${h - .7}' fill='url(#bar)'/>`
      + `<rect x='${x0}' y='${y}' width='.35' height='${h}' fill='#e8cfa8'/>`;
    if (wedge) body += `<path d='M6 ${y - .6}h1l-.2 ${h + 1.2}h-.6ZM92.9 ${y - .6}h1l-.2 ${h + 1.2}h-.6Z' fill='#6a4a2c'/>`;
  }
  // head beam, then the roof: rafter ends, battened copper slope, gable boards, copper-clad eave, ridge
  body += `<rect x='4.5' y='11.2' width='91' height='2.8' fill='url(#bar)'/>`
    + `<rect x='1.5' y='9.9' width='97' height='1.6' fill='#3b2a1c'/><rect x='1.5' y='10' width='97' height='1.4' fill='url(#rafters)'/>`
    + `<path d='M2.6 1.6H97.4L100 8.7H0Z' fill='url(#copper)'/><path d='M2.6 1.6H97.4L100 8.7H0Z' fill='url(#seams)'/><path d='M2.6 1.6H97.4L100 8.7H0Z' fill='url(#light)'/>`
    + `<path d='M2.7 1.2L-.4 8.8' stroke='#5c4029'/><path d='M97.3 1.2L100.4 8.8' stroke='#432e1d'/>`
    + `<rect x='-.5' y='8.5' width='101' height='1.6' rx='.3' fill='#557c6d'/><path d='M-.3 8.6H100.3' stroke='#d4e6dc' stroke-width='.2' opacity='.6'/>`
    + `<rect x='3.6' y='.1' width='92.8' height='2.2' rx='1' fill='#5f8576'/><path d='M4.2 .55H95.8' stroke='#d8eae1' stroke-width='.25' opacity='.6'/>`;
  return { src: svg(`-1 -1 102 ${frameHeight(layout) + 1}`, body), height: frameHeight(layout) + 1 };
}

export default function EmaRack({ photos, className }: { photos: Shot[]; className?: string }) {
  const desk = frameImage(DESK);
  const phone = frameImage(PHONE);
  const body = {
    "--bar0": BAR0,
    "--wD": DESK.W, "--tD": DESK.tier, "--hD": frameHeight(DESK),
    "--wM": PHONE.W, "--tM": PHONE.tier, "--hM": frameHeight(PHONE),
  } as CSSProperties;
  return (
    <div className={`${r.rack} ${className ?? ""}`} role="group" aria-label="Photos from Japan, painted on ema plaques">
      <div className={r.body} style={body}>
        <span className={`${r.frame} ${r.frameDesk}`} style={{ height: `${desk.height}cqi`, backgroundImage: desk.src }} aria-hidden="true" />
        <span className={`${r.frame} ${r.framePhone}`} style={{ height: `${phone.height}cqi`, backgroundImage: phone.src }} aria-hidden="true" />
        {plaques.map((plaque, index) => {
          const shot = plaque.photo !== undefined ? photos[plaque.photo] : undefined;
          if (plaque.photo !== undefined && !shot) return null;
          const total = plaque.cord + BASE + PAD.bottom;
          const style = {
            "--t": plaque.bar,
            "--x": plaque.x,
            "--tm": plaque.phone?.[0] ?? 0,
            "--xm": plaque.phone?.[1] ?? 0,
            "--rest": `${shot ? 0 : plaque.tilt ?? 0}deg`,
            "--dir": index % 3 === 1 ? -1 : 1,
            "--at": (((plaque.bar * 7 + index * 3) % 20) / 20) * .45,
            "--img": IMG_W / 150,
            "--pad": PAD.left / 150,
            "--origin": `${((PAD.left + 75) / IMG_W) * 100}% 0`,
            aspectRatio: `${IMG_W} / ${total}`,
            backgroundImage: boardImage(plaque, index),
          } as CSSProperties;
          return (
            <div key={index} className={r.hang} style={style} aria-hidden={shot ? undefined : true}
              data-photo={shot ? "" : undefined} data-back={plaque.back || undefined} data-phone={plaque.phone ? "" : undefined}>
              {shot && (
                <div className={r.pic} style={{ top: `${((plaque.cord + WIN.y) / total) * 100}%`, left: `${((WIN.x + PAD.left) / IMG_W) * 100}%`, width: `${(WIN.w / IMG_W) * 100}%` }}>
                  <Photo {...shot} aspect={`${WIN.w} / ${WIN.h}`} sizes="(max-width: 700px) 24vw, 140px" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
