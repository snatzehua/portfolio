import Image from "next/image";
import { Link } from "next-view-transitions";
import VlogCamera from "@/components/lifestyle-journeys/vlog-camera";
import { chapters } from "@/components/lifestyle-journeys/chapters";
import { LifestylePreview, PreviewLink, PreviewStill } from "./lifestyle-preview";

/*
 * The homepage Lifestyle section (approved 9 December 2026; it replaced the forest banner and its blacksmithing
 * polaroids): the Sony camera back from the Norway chapter beside the live chapters. Pointing at or focusing a chapter
 * shows that chapter's film still (the poster of the film it plays) on the camera screen; each row opens its chapter on
 * /lifestyle. Stills only: not the aurora photos, which were taken by phone, so they don't belong on the camera's screen.
 * All words are the author's: the section's heading and line, and each chapter's number, name and title from chapters.ts
 * (restoring or shelving a chapter there updates this list; a chapter shows here only once it has a still below).
 */
const stills: Record<string, { src: string; letterbox?: boolean }> = {
  norway: { src: "/videos/lifestyle/lofoten.jpg" },
  spain: { src: "/videos/lifestyle/camino.jpg" },
  // The coach film is landscape: the upright camera plays it back letterboxed rather than cropped.
  "amsterdam-rome": { src: "/videos/lifestyle/flixbus.jpg", letterbox: true },
};
const shown = chapters.flatMap((chapter) => (stills[chapter.id] ? [{ ...chapter, still: stills[chapter.id] }] : []));

export default function HomeLifestyle() {
  return (
    <section className="home-lifestyle" id="lifestyle" aria-labelledby="overview-lifestyle">
      <div className="home-section-heading">
        <h2 id="overview-lifestyle">Outside the screen</h2>
        <Link className="text-link" href="/lifestyle">Lifestyle <span aria-hidden="true">→</span></Link>
      </div>
      <LifestylePreview initial={shown[0].id}>
        <div className="home-lifestyle-body">
          <div className="home-lifestyle-copy">
            <p className="home-lifestyle-line">What I do in my spare time</p>
            <ol className="home-lifestyle-chapters">
              {shown.map((chapter) => (
                <li key={chapter.id}>
                  <PreviewLink id={chapter.id} href={`/lifestyle#${chapter.id}`}>
                    <span className="meta-line"><span>{chapter.number}</span><span>{chapter.name}</span></span>
                    <span className="lifestyle-preview-title">{chapter.title} <span aria-hidden="true">→</span></span>
                  </PreviewLink>
                </li>
              ))}
            </ol>
          </div>
          <div className="home-lifestyle-camera" aria-hidden="true">
            <VlogCamera>
              {shown.map((chapter) => (
                <PreviewStill key={chapter.id} id={chapter.id}>
                  <Image src={chapter.still.src} alt="" fill sizes="(max-width: 600px) 80px, 130px" className={chapter.still.letterbox ? "lifestyle-preview-letterbox" : undefined} />
                </PreviewStill>
              ))}
            </VlogCamera>
          </div>
        </div>
      </LifestylePreview>
    </section>
  );
}
