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
 * print its turning heading names; on /projects a print lights while pointed at or focused, via .print-wall-hover). Frame and label are one link. Render inside
 * <ul className="print-row"> within <div className="print-wall">; styles in project-print.css.
 */

const coverSizes = "(max-width: 600px) 84vw, (max-width: 900px) 40vw, 320px";

// The label's medium line, from the project's tags, as a museum label lists materials: "Python, Sentinel-1/2,
// Geospatial analysis and Time-series forecasting". Tags keep the author's capitals: a topic ("Backtesting") can't be
// told from a tool's name ("Python") by its spelling, and lowering only some read unevenly. Hyphens become
// non-breaking ones, so "Time-series" or "Sentinel-1/2" never splits across lines.
function medium(tags: string[]) {
  const words = tags.map(tag => tag.replaceAll("-", "‑"));
  return words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}` : words[0];
}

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
    <Link href={project.href} id={anchorId} className="print-link" onPointerEnter={onPointerEnter} onFocus={onFocus}>
      <span className="print-hanging" aria-hidden="true"><span className="print-cable" /><span className="print-cable" /></span>
      <span className="print-pool" aria-hidden="true" />
      <span className="print-lamp" aria-hidden="true"><span className="print-lamp-lip" /></span>
      <span className="print-frame">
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
        {project.award && <span className="print-medal-hang"><PrintMedal place={project.award.place} /></span>}
      </span>
      <div className="print-label">
        <div className="print-tombstone">
          <div className="print-heading"><h3>{project.title}</h3>{project.period && <span>, {project.period}</span>}</div>
          {project.tags && project.tags.length > 0 && <p className="print-medium">{medium(project.tags)}</p>}
          {project.role?.trim() && <p className="print-credit">{project.role.trim()}</p>}
          {project.award && <p className="print-award">{placeWords[project.award.place].word}, {project.award.event}</p>}
          {project.writeupInProgress && <p className="print-note">Write-up in progress</p>}
        </div>
        <p className="print-text">{project.summary}</p>
        <span className="card-action">View project <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  </li>;
});

export default ProjectPrint;
