import Image from "next/image";
import { Link } from "next-view-transitions";
import type { ProjectCardData } from "@/content/project-cards";

export type { ProjectCardData } from "@/content/project-cards";

// The card on /projects. Every card shows the full 8:3 cover, uncropped (author request, 4 December 2026; cards were
// 1.6:1 centre crops from 1 December). The card's data comes from toProjectCard(). The homepage hangs its selected
// projects as framed prints instead (home-projects.tsx, 13 December 2026).
const coverSizes = "(max-width: 600px) 92vw, (max-width: 900px) 45vw, 360px";

export type ProjectCardProps = {
  project: ProjectCardData;
  headingLevel?: 2 | 3;
  /** Fragment target, used on /projects (#project-<slug>). */
  anchorId?: string;
  priority?: boolean;
};

export default function ProjectCard({ project, headingLevel = 3, anchorId, priority = false }: ProjectCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const { image } = project;
  return <Link href={project.href} id={anchorId} className="project-card">
    <div className="project-cover"><Image src={image.src} alt={image.alt} fill sizes={coverSizes} quality={90} className="project-cover-image" style={image.position ? { objectPosition: image.position } : undefined} priority={priority} /></div>
    <div className="project-card-content">
      <p className="meta-line card-meta">{project.period && <span>{project.period}</span>}{project.writeupInProgress && <span>Write-up in progress</span>}</p>
      <Heading>{project.title}</Heading>
      <p>{project.summary}</p>
      {project.role && <p className="project-role">{project.role}</p>}
      <span className="card-action">View project <span aria-hidden="true">→</span></span>
    </div>
  </Link>;
}
