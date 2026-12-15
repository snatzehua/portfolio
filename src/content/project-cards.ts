import { projectAwards, type ProjectAward } from "./project-awards";
import { projectCover } from "./project-covers";
import { projectPath } from "./project-path";
import { hasFullProjectWriteup } from "./project-writeups";
import type { Project } from "./types";

/*
 * What a project card shows, resolved on the server. The card lists on the homepage and /projects are client components,
 * so resolving the image here keeps the cover manifest (project-covers.ts) out of the browser bundles.
 */

// Satellite crop forecasting uses its Sentinel-2 context image on every card.
const cardImageOverrides: Record<string, ProjectCardImage> = {
  "crop-yield-research": { src: "/images/projects/crop-yield-satellite.png", alt: "Sentinel-2 view of fields and cloud cover around Haut-Rhin, Alsace, on 13 July 2023, used in the maize research project", position: "center 80%" },
};

type ProjectCardImage = { src: string; alt: string; position?: string };

export type ProjectCardData = Pick<Project, "slug" | "title" | "summary"> & Partial<Pick<Project, "period" | "role" | "tags">> & {
  href: string;
  image: ProjectCardImage;
  /** True while the public page shows the write-up placeholder. */
  writeupInProgress: boolean;
  /** A competition placing stated in the write-up (project-awards.ts): a medal on the print and a line on its label. */
  award?: ProjectAward;
};

export function toProjectCard(project: Pick<Project, "slug" | "title" | "summary" | "cover" | "coverAlt" | "period" | "role" | "tags">): ProjectCardData {
  const { src, alt } = projectCover(project.cover, project.coverAlt);
  return {
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    period: project.period,
    role: project.role,
    tags: project.tags,
    href: projectPath(project),
    image: cardImageOverrides[project.slug] ?? { src, alt },
    writeupInProgress: !hasFullProjectWriteup(project.slug),
    ...(projectAwards[project.slug] && { award: projectAwards[project.slug] }),
  };
}
