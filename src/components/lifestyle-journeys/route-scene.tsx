import Film from "./film";
import Seatback from "./seatback";
import { Label, scene, type Clip } from "./scene";
import s from "./journeys.module.css";

/*
 * 03 Worst Idea, Amsterdam → Milan → Rome. Two coach tickets, one per leg, lie slightly overlapped (stubs intact), already in place when the chapter arrives, and the film plays on a seatback screen beside an identical switched-off seat.
 * Ticket text is only the route the author supplied.
 */
const busFilm: Clip = {
  src: "/videos/lifestyle/flixbus.mp4",
  poster: "/videos/lifestyle/flixbus.jpg",
  width: 1280,
  height: 720,
  alt: "Bus journey from Amsterdam through Milan to Rome",
};
const legs = [
  ["Amsterdam", "Milano"],
  ["Milano", "Roma"],
] as const;

/*
 * A printed barcode for each stub: bars and gaps of one to four modules in an uneven run between quiet zones, so it
 * never repeats the way a stripe pattern does. It encodes nothing. Drawn once per leg as one path.
 */
function barcode(seed: number) {
  let state = seed;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  // Bars at even places, gaps at odd ones: start and end guards of bars, so the run ends on a gap before the end guard.
  const widths = [2, 1, 1, 1];
  while (widths.reduce((sum, width) => sum + width, 0) < 58 || widths.length % 2) widths.push(1 + Math.floor(next() ** 1.6 * 4));
  widths.push(1, 1, 2);
  let x = 3; // quiet zone
  const bars = widths.map((width, index) => {
    const bar = index % 2 ? "" : `M${x} 0h${width}v1h-${width}Z`;
    x += width;
    return bar;
  });
  return { d: bars.join(""), width: x + 3 };
}
const barcodes = legs.map((_, index) => barcode(17 + index * 29));

export default function RouteScene() {
  return (
    <section {...scene(2, s.route)}>
      <div className={s.stage}>
        <Label
          index={2}
          className={s.routeLabel}
        >
          <p>
            A bus from Amsterdam to Rome over 26 hours to save a couple hundred
            euros. I ran out of water 6 hours in.
          </p>
        </Label>
        <div className={s.ticketWrap} aria-hidden="true">
          {legs.map(([from, to], index) => (
            <div
              key={from}
              className={`${s.ticket} ${index ? s.ticketSecond : s.ticketFirst}`}
            >
              <div className={s.ticketPaper}>
                <div className={s.ticketMain}>
                  <span className={s.ticketType}>Coach · single</span>
                  <span className={s.ticketRoute}>
                    <b>{from}</b>
                    <i>→</i>
                    <b>{to}</b>
                  </span>
                  <span className={s.ticketFields}>
                    <span>
                      leg<b>{index + 1} of 2</b>
                    </span>
                    <span>
                      seat<b>—</b>
                    </span>
                  </span>
                </div>
                <div className={s.ticketStub}>
                  <span>Boarding</span>
                  <svg className={s.barcode} viewBox={`0 0 ${barcodes[index].width} 1`} preserveAspectRatio="none">
                    <path d={barcodes[index].d} />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className={s.seatSpot}>
          <Seatback>
            <Film
              {...busFilm}
              label={busFilm.alt}
              ambient
              sizes="(max-width: 700px) 80vw, 40vw"
            />
          </Seatback>
          <Seatback className={s.seatOff} />
        </div>
      </div>
    </section>
  );
}
