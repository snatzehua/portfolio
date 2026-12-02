import Image from "next/image";
import type { CSSProperties } from "react";
import { media } from "@/content/media";
import SectionHeader from "@/components/portfolio/section-header";
import NativeMediaLimit from "@/components/portfolio/native-media-limit";
import EssayViewer from "@/components/portfolio/photo-gallery";
import notes from "@/components/tab-viewer/lifestyle-notes.module.css";
import JourneyScroller, { type Chapter } from "./journey-scroller";
import Film from "./film";
import Postcard from "./postcard";
import PolaroidString from "./polaroid-string";
import s from "./journeys.module.css";

/*
 * Development preview of the Lifestyle redesign (`/lifestyle?preview=journeys`). Each journey is a
 * full-screen scene built from one drawn object that suits its media; the media here are stand-ins.
 */

type Shot = { src: string; alt: string };
type Clip = { src: string; poster: string; width: number; height: number; alt: string };

const chapters: Chapter[] = [
  { id: "norway", name: "Norway" },
  { id: "amsterdam-rome", name: "Amsterdam → Rome" },
  { id: "europe", name: "European favourites" },
  { id: "japan", name: "Japan" },
  { id: "forge", name: "At the forge" },
];

const norway = {
  hero: { src: "/images/lifestyle/aurora-red.webp", alt: "Red aurora above a snowy mountain range" },
  stills: [
    { src: "/images/lifestyle/aurora-green.webp", alt: "Green aurora curling over snow-covered trees" },
    { src: "/images/lifestyle/aurora-pink.webp", alt: "Pink and green northern lights above a mountain valley" },
  ],
};
const busFilm: Clip = { src: "/videos/lifestyle/flixbus.mp4", poster: "/videos/lifestyle/flixbus.jpg", width: 1280, height: 720, alt: "Bus journey from Amsterdam through Milan to Rome" };
const postcards: (Shot & { note: string; place: string; portrait?: boolean; layout: Record<string, string> })[] = [
  { src: "/images/lifestyle/budapest-parliament.webp", alt: "The red dome and Gothic spires of the Hungarian Parliament", note: "Parliament from across the river.", place: "Budapest",
    layout: { "--x": "0%", "--y": "6%", "--w": "46%", "--r": "-4deg", "--at": ".02", "--fx": "-30vw", "--fr": "-24deg", "--mx": "0%", "--my": "0%", "--mw": "62%" } },
  { src: "/images/projects/crop-paris-riverside.png", alt: "A couple beside the water at sunset in Paris", note: "A couple by the river, just before dark.", place: "Paris",
    layout: { "--x": "46%", "--y": "0%", "--w": "38%", "--r": "3deg", "--at": ".14", "--fx": "24vw", "--fr": "22deg", "--mx": "38%", "--my": "20%", "--mw": "60%" } },
  { src: "/images/lifestyle/monument-statues.webp", alt: "Statues silhouetted against blue sky at the base of a stone column", note: "Looking up from the base of the column.", place: "Europe",
    layout: { "--x": "8%", "--y": "52%", "--w": "40%", "--r": "2deg", "--at": ".26", "--fx": "-12vw", "--fr": "-14deg", "--mx": "4%", "--my": "47%", "--mw": "58%" } },
  { src: "/images/lifestyle/tivoli-triptych.jpg", alt: "Three stacked views of Tivoli Gardens: a sunlit lake, mist over the water after dark, and a roller coaster beside a pagoda", note: "Tivoli, three times in one day.", place: "Copenhagen", portrait: true,
    layout: { "--x": "60%", "--y": "28%", "--w": "23%", "--r": "-3deg", "--at": ".38", "--fx": "18vw", "--fr": "16deg", "--mx": "64%", "--my": "52%", "--mw": "34%" } },
];
const japanFilm: Clip = { src: "/videos/japan-vlog-portfolio.mp4", poster: "/images/IMG_3726.webp", width: 1080, height: 1920, alt: "Japan travel vlog" };
const japanStills: Shot[] = [
  { src: "/images/grid/photo2.webp", alt: "A lantern lighting up red foliage at dusk" },
  { src: "/images/grid/photo5.webp", alt: "Lights spilling from doorways onto a narrow street at night" },
  { src: "/images/grid/photo7.webp", alt: "Clouds over the rooftops of a hillside town" },
];
const forgePrints: (Shot & { framed?: boolean })[] = [
  { src: "/images/blacksmith1-polaroid.png", alt: "An instant print from the blacksmithing workshop" },
  { src: "/images/lifestyle/plate-armour.webp", alt: "A suit of plate armour lit against a dark backdrop", framed: true },
  { src: "/images/blacksmith2-polaroid.png", alt: "A finished blade from the workshop" },
];
const cameraRoll: (Shot | Clip)[] = [
  { src: "/images/grid/photo4.webp", alt: "Snow-covered branches against a pale blue sky" },
  { src: "/images/grid/photo8.webp", alt: "Power lines crossing a snow-covered landscape" },
  { src: "/images/projects/crop-paris-night.png", alt: "Red flares lighting a Paris crowd after dark" },
  { src: "/images/grid/photo3.webp", alt: "A city street seen between rows of buildings" },
  { src: "/images/grid/photo9.webp", alt: "A city skyline in the golden evening light" },
  { src: "/videos/lifestyle/travel-4958.mp4", poster: "/videos/lifestyle/travel-4958.jpg", width: 720, height: 1280, alt: "A crowd dressed in orange on a canal boat" },
  { src: "/images/grid/photo1.webp", alt: "The sun low over a city and its river" },
  { src: "/images/lifestyle/sea-kayak.webp", alt: "Two paddlers in an orange kayak beyond a swell" },
  { src: "/images/lifestyle/hillside-climb.webp", alt: "A lone hiker climbing a steep hillside at dusk" },
  { src: "/images/lifestyle/rocky-ledge.webp", alt: "Three people on a ledge beneath an overhanging rock face" },
  { src: "/images/grid/photo6.webp", alt: "Trees reflected in a stretch of open water" },
  { src: "/images/lifestyle/print-at-the-table.webp", alt: "Friends sitting together at a table" },
  { src: "/images/lifestyle/print-cathedral.webp", alt: "Friends in front of a cathedral" },
  { src: "/images/lifestyle/print-certificates.webp", alt: "Two people holding certificates" },
];

/** A photo the shared viewer can open; `aspect` crops it, otherwise it keeps its own ratio. */
function Photo({ src, alt, className, sizes = "40vw", aspect, priority }: Shot & { className?: string; sizes?: string; aspect?: string; priority?: boolean }) {
  const size = media[src];
  return (
    <a className={`${s.photo} ${className ?? ""}`} data-essay-photo href={src} aria-label={`Enlarge: ${alt}`}>
      <span className={s.shot} style={{ aspectRatio: aspect ?? `${size.width} / ${size.height}` }}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} />
      </span>
    </a>
  );
}

function Label({ index, kicker, title, children, className }: { index: number; kicker: string; title: string; children?: React.ReactNode; className?: string }) {
  return (
    <header className={`${s.label} ${className ?? ""}`}>
      <p className={s.kicker}>{String(index + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")} · {kicker}</p>
      <h2 id={`${chapters[index].id}-title`}>{title}</h2>
      {children}
    </header>
  );
}

const scene = (index: number, className: string) => ({
  id: chapters[index].id,
  "data-scene": "",
  className: `${s.scene} ${className}`,
  style: { zIndex: index + 1 } as CSSProperties,
  "aria-labelledby": `${chapters[index].id}-title`,
});

function Boot({ at, flip }: { at: number; flip?: boolean }) {
  return (
    <svg className={s.boot} style={{ "--at": at, "--lift": flip ? "-7px" : "7px" } as CSSProperties} viewBox="0 0 40 18" aria-hidden="true">
      <path d="M2 9c0-5 6-7 14-7 9 0 13 3 13 7s-4 7-13 7C8 16 2 14 2 9z" /><path d="M31 5c3 0 6 2 6 4s-3 4-6 4c-1.5 0-2-2-2-4s.5-4 2-4z" />
    </svg>
  );
}

export default function LifestyleJourneys() {
  return (
    <NativeMediaLimit>
      <div className={s.page}>
        <div className={s.masthead}>
          <SectionHeader section="lifestyle" title="Lifestyle" headingId="lifestyle-heading" />
          <aside className={notes.note}>
            <h2>Camera stack</h2>
            <ul><li>iPhone 15 Pro</li><li>Sony A6400</li><li>DJI Osmo Nano</li></ul>
          </aside>
        </div>

        <EssayViewer>
          <JourneyScroller chapters={chapters}>
            {/* 01 Norway: open the cabin window, then push through it into the sky. */}
            <section {...scene(0, s.norway)}>
              <div className={s.stage}>
                <p className={s.windowHint} aria-hidden="true">Scroll to open the window</p>
                <div className={s.window}>
                  <div className={s.view}><Photo {...norway.hero} sizes="100vw" aspect="auto" priority className={s.viewPhoto} /></div>
                  <div className={`${s.sash} ${s.sashLeft}`} aria-hidden="true" />
                  <div className={`${s.sash} ${s.sashRight}`} aria-hidden="true" />
                </div>
                <Label index={0} kicker="Norway" title="Exploits in Norway" className={s.norwayLabel}>
                  <p>Placeholder: one line about the trip.</p>
                </Label>
                <div className={s.frost}>
                  {norway.stills.map((still) => <Photo key={still.src} {...still} aspect="1" sizes="220px" className={s.polaroid} />)}
                </div>
              </div>
            </section>

            {/* 02 Amsterdam → Rome: a coach ticket tears, the route draws, the film plays in a coach window. */}
            <section {...scene(1, s.route)}>
              <div className={s.stage}>
                <svg className={s.map} viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
                  <defs>
                    <mask id="route-reveal"><path className={s.routeReveal} d="M380 110 C470 60 560 180 640 160 S830 70 930 130" pathLength={1} /></mask>
                  </defs>
                  <path className={s.routeLine} d="M380 110 C470 60 560 180 640 160 S830 70 930 130" mask="url(#route-reveal)" />
                  {[{ x: 380, y: 110, name: "Amsterdam", at: .02 }, { x: 640, y: 160, name: "Milano", at: .48 }, { x: 930, y: 130, name: "Roma", at: .92 }].map((stop) => (
                    <g key={stop.name} className={s.stop} style={{ "--at": stop.at } as CSSProperties}>
                      <circle cx={stop.x} cy={stop.y} r="7" /><circle cx={stop.x} cy={stop.y} r="15" className={s.stopRing} />
                      <text x={stop.x} y={stop.y - 26} textAnchor="middle">{stop.name}</text>
                    </g>
                  ))}
                </svg>
                <Label index={1} kicker="Amsterdam → Milan → Rome" title="Best & Worst Ideas" className={s.routeLabel}>
                  <p>Two spur-of-the-moment trips. One by coach from Amsterdam to Rome, the other on foot in Spain.</p>
                </Label>
                <div className={s.ticketWrap} aria-hidden="true">
                  <div className={s.ticket}>
                    <div className={s.ticketMain}>
                      <span className={s.ticketType}>Coach · single</span>
                      <span className={s.ticketRoute}><b>Amsterdam</b><i>→</i><b>Roma</b></span>
                      <span className={s.ticketFields}><span>via<b>Milano</b></span><span>time<b>26 h</b></span><span>seat<b>—</b></span></span>
                    </div>
                    <div className={s.ticketStub}><span>Boarding</span><span className={s.barcode} /></div>
                  </div>
                </div>
                <div className={s.coach}>
                  <Film {...busFilm} label={busFilm.alt} ambient sizes="(max-width: 700px) 90vw, 46vw" />
                </div>
                <div className={s.worst}>
                  <span>…and the worst idea: Spain, on foot</span>
                  <div className={s.boots}>{[0, 1, 2, 3, 4, 5, 6, 7].map((step) => <Boot key={step} at={step / 8} flip={step % 2 === 1} />)}</div>
                </div>
              </div>
            </section>

            {/* 03 European favourites: postcards dealt onto a tablecloth; each turns over. */}
            <section {...scene(2, s.europe)}>
              <div className={s.stage}>
                <Label index={2} kicker="Budapest · Paris · Copenhagen" title="European Favourites" className={s.europeLabel}>
                  <p>Turn a card over for the note on the back.</p>
                </Label>
                <div className={s.table}>
                  {postcards.map((card) => (
                    <Postcard key={card.src} note={card.note} place={card.place} portrait={card.portrait} style={card.layout as CSSProperties}
                      front={<Photo src={card.src} alt={card.alt} aspect={card.portrait ? "9 / 16" : "3 / 2"} sizes="(max-width: 700px) 60vw, 36vw" />} />
                  ))}
                </div>
              </div>
            </section>

            {/* 04 Japan: a noren parts onto a warm room; the vlog plays on a phone, stills hang as ema. */}
            <section {...scene(3, s.japan)}>
              <div className={s.stage}>
                <Label index={3} kicker="Japan" title="2 months in Japan" className={s.japanLabel}>
                  <p>Placeholder: where you went and what stayed with you.</p>
                </Label>
                <div className={s.phone}>
                  <Film {...japanFilm} label={japanFilm.alt} sizes="(max-width: 700px) 50vw, 320px" />
                </div>
                <div className={s.rail}>
                  {japanStills.map((still, index) => (
                    <div key={still.src} className={s.ema} style={{ "--at": index * .12 } as CSSProperties}>
                      <Photo {...still} aspect="4 / 3" sizes="200px" />
                    </div>
                  ))}
                </div>
                <div className={s.noren} aria-hidden="true">
                  <span className={s.rod} />
                  <span className={s.panel} style={{ "--dir": -1, "--cx": "calc(100% + 4px)" } as CSSProperties} />
                  <span className={s.panel} style={{ "--dir": 1, "--cx": "-4px" } as CSSProperties} />
                </div>
              </div>
            </section>

            {/* 05 The forge: prints drop onto a wire against a soot wall, lit from below by the fire. */}
            <section {...scene(4, s.forge)}>
              <div className={s.stage}>
                <div className={s.embers} aria-hidden="true">
                  {Array.from({ length: 18 }, (_, index) => (
                    <span key={index} style={{ "--x": `${(index * 37) % 100}%`, "--dur": `${5 + (index % 5)}s`, "--delay": `${-(index * .9) % 7}s`, "--drift": `${(index % 2 ? 1 : -1) * (10 + (index * 13) % 40)}px` } as CSSProperties} />
                  ))}
                </div>
                <svg className={s.wire} viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 20 Q500 120 1010 20" /></svg>
                <div className={s.prints}>
                  {forgePrints.map((print, index) => (
                    <div key={print.src} className={s.hang} style={{ "--at": index * .14, "--swing": `${[-13, 9, -10][index]}deg`, "--sag": `${[30, 52, 30][index]}px` } as CSSProperties}>
                      <Photo {...print} aspect={print.framed ? "1" : undefined} sizes="(max-width: 700px) 30vw, 280px" className={print.framed ? s.framed : undefined} />
                    </div>
                  ))}
                </div>
                <span className={s.anvil} aria-hidden="true" />
                <Label index={4} kicker="The workshop" title="At the forge" className={s.forgeLabel}>
                  <p>Placeholder: what you made, and where.</p>
                </Label>
              </div>
            </section>
          </JourneyScroller>

          {/* Exit: back on paper, the camera roll drops in as a string of polaroids. */}
          <section className={s.roll} aria-labelledby="camera-roll-title">
            <header className={s.rollHeader}>
              <h2 id="camera-roll-title">More from the camera roll</h2>
              <p>Scroll sideways <span aria-hidden="true">→</span></p>
            </header>
            <PolaroidString>
              {cameraRoll.map((item) => "poster" in item
                ? <Film key={item.src} {...item} label={item.alt} className={s.rollFilm} sizes="200px" />
                : <Photo key={item.src} {...item} aspect="1" sizes="200px" className={s.polaroid} />)}
            </PolaroidString>
          </section>
        </EssayViewer>
      </div>
    </NativeMediaLimit>
  );
}
