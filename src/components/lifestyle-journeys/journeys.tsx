import SectionHeader from "@/components/portfolio/section-header";
import EssayViewer from "@/components/portfolio/photo-gallery";
import JourneyScroller from "./journey-scroller";
import NorwayScene from "./norway-scene";
import RouteScene from "./route-scene";
import SpainScene from "./spain-scene";
import JapanMapScene from "./japan-map-scene";
import s from "./journeys.module.css";

/*
 * The Lifestyle page (live since 4 December 2026; prototyped 2 December). Each journey is a full-screen scene
 * built from one drawn object that suits its media. Chapter copy is limited to what the author has supplied.
 *
 * On 9 December 2026, at the author's request, European favourites (SportsBarScene), Japan (JapanScene, or the
 * PlatformScene prototype), At the forge (ForgeScene) and the closing camera roll (CameraRoll) came off the page for
 * now. Their components stay on disk; to restore one, render it here again (chapters in order, then the camera roll
 * after the JourneyScroller) and take its id out of `shelved` in chapters.ts.
 *
 * The "Camera stack" note beside the heading (iPhone 15 Pro, Sony A6400, DJI Osmo Nano) was removed at the author's
 * request on 15 December 2026; its styles are in git history (lifestyle-notes.module.css).
 */

export default function LifestyleJourneys() {
  // --media-viewport-width and --media-dpr come from <html> (native-media-limit.tsx, rendered by the frame).
  return (
    <div>
      <div className={s.masthead}>
        <SectionHeader section="lifestyle" title="Lifestyle" headingId="lifestyle-heading" />
      </div>

      <EssayViewer>
        <JourneyScroller>
          <NorwayScene />

          <SpainScene />

          <RouteScene />

          <JapanMapScene />
        </JourneyScroller>
      </EssayViewer>
    </div>
  );
}
