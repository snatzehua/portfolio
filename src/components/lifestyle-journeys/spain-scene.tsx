import BusStop from "./bus-stop";
import CaminoMap from "./camino-map";
import Credential from "./credential";
import Film from "./film";
import IPhone from "./iphone";
import Pack from "./pack";
import Waymarker from "./waymarker";
import { Label, scene, type Clip } from "./scene";
import s from "./journeys.module.css";
import sp from "./spain.module.css";

// The author's Camino vlog, on a phone taken out while the credential opens (author request, 7 December 2026).
const caminoFilm: Clip = { src: "/videos/lifestyle/camino.mp4", poster: "/videos/lifestyle/camino.jpg", width: 720, height: 1280, alt: "Vlog walking the Camino Inglés from Ferrol to Santiago" };

/*
 * 02 Best Idea, Spain on foot (author's choice, 6 December 2026): the walk told by the author's own pilgrim credential.
 * It arrives closed, the cover opens, and the pages unfold one by one, so the stamps collected each day along the Camino
 * Inglés are revealed in the order they were earned. It opens over a bus shelter (bus-stop.tsx), and while it unfolds a
 * phone rises from the bottom of the screen, as if taken out, playing the vlog. On phones the credential turns a quarter
 * turn and opens downwards, then the phone swings in over it (.turn, spain.module.css).
 * Styles and phases: spain.module.css; the credential's folds: credential.module.css.
 */
export default function SpainScene() {
  return (
    <section {...scene(1, sp.spain)}>
      <div className={`${s.stage} ${sp.stage}`}>
        <Label index={1} className={sp.spainLabel}>
          <p>A spur-of-the-moment decision to walk 120 km through Spain over five days. Some of the most fun I ever had.</p>
        </Label>
        <BusStop className={sp.shelter} />
        <Pack className={sp.pack} />
        <div className={sp.table}>
          <div className={sp.mapSpot}><CaminoMap /></div>
          <div className={sp.turn}><Credential className={sp.credential} /></div>
        </div>
        <Waymarker className={sp.waymarker} />
        <div className={sp.phoneSpot}>
          <IPhone><Film {...caminoFilm} label={caminoFilm.alt} ambient sizes="(max-width: 700px) 40vw, 30svh" /></IPhone>
        </div>
      </div>
    </section>
  );
}
