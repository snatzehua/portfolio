import Image from "next/image";
import { Link } from "next-view-transitions";
import { projectPath } from "@/content/project-path";
import type { Project } from "@/content/types";
import { projectCover } from "@/content/project-covers";
import { hasFullProjectWriteup } from "@/content/project-writeups";

// One card for the homepage and /projects. Every card shows the full 8:3 cover, uncropped (author request,
// 4 December 2026; cards were 1.6:1 centre crops from 1 December).
// Satellite crop forecasting uses its Sentinel-2 context image on every card.
const cardImageOverrides: Record<string, { src: string; alt: string; position?: string }> = {
  "crop-yield-research": { src: "/images/projects/crop-yield-satellite.png", alt: "Sentinel-2 view of fields and cloud cover around Haut-Rhin, Alsace, on 13 July 2023, used in the maize research project", position: "center 80%" },
};

const coverSizes = "(max-width: 600px) 92vw, (max-width: 900px) 45vw, 360px";

export type ProjectCardData = Pick<Project, "slug" | "title" | "summary" | "cover" | "coverAlt"> & Partial<Pick<Project, "period" | "role">>;

export type ProjectCardProps = {
  project: ProjectCardData;
  /** Period, "Write-up WIP" tag and role. The homepage hides them. */
  details?: boolean;
  headingLevel?: 2 | 3;
  /** Fragment target, used on /projects (#project-<slug>). */
  anchorId?: string;
  priority?: boolean;
  /** Homepage rotation highlight. */
  highlighted?: boolean;
};

export default function ProjectCard({ project, details = true, headingLevel = 3, anchorId, priority = false, highlighted = false }: ProjectCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const image = cardImageOverrides[project.slug] ?? projectCover(project.cover, project.coverAlt);
  return <Link href={projectPath(project)} id={anchorId} data-highlighted={highlighted || undefined} className="project-card">
    <div className="project-cover"><Image src={image.src} alt={image.alt} fill sizes={coverSizes} quality={90} className="project-cover-image" style={"position" in image && image.position ? { objectPosition: image.position } : undefined} priority={priority} /></div>
    <div className="project-card-content">
      {details && <div className="card-meta">{project.period && <span>{project.period}</span>}{!hasFullProjectWriteup(project.slug) && <span>Write-up WIP</span>}</div>}
      <Heading>{project.title}</Heading>
      <p>{project.summary}</p>
      {details && project.role && <p className="project-role">{project.role}</p>}
      <span className="card-action">View project <span aria-hidden="true">→</span></span>
    </div>
  </Link>;
}
