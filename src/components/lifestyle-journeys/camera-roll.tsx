import Film from "./film";
import PolaroidString from "./polaroid-string";
import { Photo, type Clip, type Shot } from "./scene";
import s from "./journeys.module.css";

/*
 * The exit after the last chapter: back on paper, the camera roll drops in as a string of polaroids. Off the page for now
 * (author request, 9 December 2026); kept here, as it was, to put back after the JourneyScroller in journeys.tsx
 * (inside the EssayViewer, so its photos open in the shared viewer).
 */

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

export default function CameraRoll() {
  return (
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
  );
}
