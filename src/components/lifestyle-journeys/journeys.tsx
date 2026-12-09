import SectionHeader from "@/components/portfolio/section-header";
import NativeMediaLimit from "@/components/portfolio/native-media-limit";
import EssayViewer from "@/components/portfolio/photo-gallery";
import notes from "@/components/tab-viewer/lifestyle-notes.module.css";
import JourneyScroller from "./journey-scroller";
import { chapters } from "./scene";
import NorwayScene from "./norway-scene";
import RouteScene from "./route-scene";
import SpainScene from "./spain-scene";
import s from "./journeys.module.css";

/*
 * The Lifestyle page (live since 4 December 2026; prototyped 2 December). Each journey is a full-screen scene
 * built from one drawn object that suits its media. Chapter copy is limited to what the author has supplied.
 *
 * On 9 December 2026, at the author's request, European favourites (SportsBarScene), Japan (JapanScene, or the
 * PlatformScene prototype), At the forge (ForgeScene) and the closing camera roll (CameraRoll) came off the page for
 * now. Their components stay on disk; to restore one, render it here again (chapters in order, then the camera roll
 * after the JourneyScroller) and take its id out of `shelved` in scene.tsx.
 */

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
            <NorwayScene />

            <SpainScene />

            <RouteScene />
          </JourneyScroller>
        </EssayViewer>
      </div>
    </NativeMediaLimit>
  );
}
