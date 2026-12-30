import Image from "next/image";
import { Link } from "next-view-transitions";
import { memo, type FocusEvent, type PointerEvent } from "react";
import { placeWords } from "@/content/project-awards";
import type { ProjectCardData } from "@/content/project-cards";
import PrintMedal from "./print-medal";
import "./project-print.css";

/*
 * A project as a framed print hung on the wall, with a museum label under it: the homepage's selected projects
 * (home-projects.tsx, 13 December 2026) and every project on /projects (the same day, author request). It hangs on
 * two steel cables from a gallery rail and carries a brass picture light, on whenever `lit` (the homepage lights the
 * print its turning heading names; on /projects a print lights while pointed at or focused, via .print-wall-hover). Frame and label are one link.
 * Rail, lamp and frame are shallow boxes standing out from the wall, seen from the middle of the window as the page
 * scrolls (29 December 2026; all CSS, "Depth" in project-print.css). Render inside
 * <ul className="print-row"> within <div className="print-wall">; styles in project-print.css.
 */

const coverSizes = "(max-width: 600px) 84vw, (max-width: 900px) 40vw, 320px";

type Props = {
  project: ProjectCardData;
  lit: boolean;
  priority?: boolean;
  /** Fragment target, used on /projects (#project-<slug>). */
  anchorId?: string;
  /** Called when a mouse points at the print or the keyboard focuses it (the homepage turns its heading to it). */
  onShow?: (slug: string) => void;
};

/** Memoised, so a change of light re-renders only the prints whose light changes. */
const ProjectPrint = memo(function ProjectPrint({ project, lit, priority = false, anchorId, onShow }: Props) {
  const { image } = project;
  const onPointerEnter = onShow && ((event: PointerEvent) => { if (event.pointerType === "mouse") onShow(project.slug); });
  const onFocus = onShow && ((event: FocusEvent<HTMLAnchorElement>) => { if (event.currentTarget.matches(":focus-visible")) onShow(project.slug); });
  return <li className="print-piece" data-lit={lit || undefined}>
    <span className="print-rail" aria-hidden="true" />
    <Link href={project.href} id={anchorId} className="print-link" onPointerEnter={onPointerEnter} onFocus={onFocus}>
      <span className="print-hanging" aria-hidden="true"><span className="print-cable" /><span className="print-cable" /></span>
      <span className="print-pool" aria-hidden="true" />
      <span className="print-lamp" aria-hidden="true">
        <span className="print-lamp-cast" /><span className="print-lamp-plate" /><span className="print-lamp-arm" />
        <span className="print-lamp-hood"><span className="print-lamp-end" /><span className="print-lamp-end" /><span className="print-lamp-lip" /><span className="print-lamp-glow" /></span>
      </span>
      <span className="print-frame">
        <span className="print-cast" aria-hidden="true" />
        <span className="print-edges" aria-hidden="true"><span><span className="print-edge-light" /></span><span /><span /><span /></span>
        <span className="print-frame-light" aria-hidden="true" />
        <span className="print-mat">
          <span className="print-mat-light" aria-hidden="true" />
          <span className="print-bevel">
            <span className="print-opening">
              <Image src={image.src} alt={image.alt} fill sizes={coverSizes} quality={90} className="print-image" style={image.position ? { objectPosition: image.position } : undefined} priority={priority} />
              <span className="print-dim" aria-hidden="true" />
              <span className="print-light" aria-hidden="true" />
            </span>
          </span>
        </span>
        <span className="print-drop" aria-hidden="true" />
        {project.award && <span className="print-medal-hang"><PrintMedal place={project.award.place} /><span className="print-medal-shine" aria-hidden="true" /></span>}
      </span>
      <div className="print-label">
        {/* Just the name, its years on a smaller line under it, and what it is (author, 15 December 2026: the medium and credit lines went, and the award line,
            which the seal now carries, kept for assistive technology), with a tag while the write-up is in progress. */}
        <h3 className="print-heading">{project.title}</h3>
        {project.period && <p className="print-period meta-line"><span>{project.period}</span></p>}
        {project.award && <span className="sr-only">{placeWords[project.award.place].word}, {project.award.event}.</span>}
        {project.writeupInProgress && <span className="print-tag">Write-up in progress</span>}
        <p className="print-text">{project.summary}</p>
        <span className="card-action">View project <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  </li>;
});

export default ProjectPrint;
