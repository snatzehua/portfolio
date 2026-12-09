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

export default function RouteScene() {
  return (
    <section {...scene(2, s.route)}>
      <div className={s.stage}>
        <Label
          index={2}
          kicker="Amsterdam → Milan → Rome"
          title="Worst Idea"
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
                <span className={s.barcode} />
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
