"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { projectCollections, selectedProjectSlugs } from "@/content/project-collections";
import type { ProjectCardData } from "@/content/project-cards";
import ProjectPrint from "./project-print";

type Filter = "all" | (typeof projectCollections)[number]["id"];

// Every project hangs as a framed print with a museum label, as on the homepage (author request, 13 December 2026),
// its lamp off until the print is pointed at or keyboard-focused (author request, 13 December 2026; on touch screens,
// which can't point, every lamp stays on). The light is CSS (.print-wall-hover in project-print.css).
export default function ProjectCollection({ projects }: { projects: ProjectCardData[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const bySlug = new Map(projects.map(project => [project.slug, project]));
  const selected = selectedProjectSlugs.flatMap(slug => bySlug.get(slug) ? [bySlug.get(slug)!] : []);
  const groups = projectCollections.filter(group => filter === "all" || filter === group.id).map(group => ({
    ...group,
    projects: group.slugs.flatMap(slug => {
      const project = bySlug.get(slug);
      return project && (filter !== "all" || !selectedProjectSlugs.includes(slug)) ? [project] : [];
    }),
  }));
  const resultCount = filter === "all" ? projects.length : groups.reduce((total, group) => total + group.projects.length, 0);
  // Like the header's tabs: the current filter's underline glides to the new one through a view transition, while the
  // collections crossfade. Without view transitions, or with reduced motion, the switch is instant.
  function choose(next: Filter) {
    if (next === filter) return;
    const update = () => flushSync(() => setFilter(next));
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) update();
    else document.startViewTransition(update);
  }
  const indicator = <span className="tab-indicator" aria-hidden="true" />;

  return <>
    <div className="project-filters" role="group" aria-label="Filter projects">
      <button type="button" className="tab" aria-pressed={filter === "all"} onClick={() => choose("all")}>All{filter === "all" && indicator}</button>
      {projectCollections.map(group => <button key={group.id} type="button" className="tab" aria-pressed={filter === group.id} onClick={() => choose(group.id)}>{group.title}{filter === group.id && indicator}</button>)}
    </div>
    <p className="sr-only" role="status">Showing {resultCount} projects{filter !== "all" ? ` in ${projectCollections.find(group => group.id === filter)?.title}` : ""}.</p>
    <div className="project-collections">
      {filter === "all" && <section aria-labelledby="selected-projects-heading" className="project-collection">
        <h2 id="selected-projects-heading" className="project-collection-title">Selected work</h2>
        <div className="print-wall print-wall-hover"><ul className="print-row">{selected.map((project, i) => <ProjectPrint key={project.slug} project={project} lit={false} anchorId={`project-${project.slug}`} priority={i < 3} />)}</ul></div>
      </section>}
      {groups.map(group => !!group.projects.length && <section key={group.id} aria-labelledby={`collection-${group.id}`} className="project-collection">
        <h2 id={`collection-${group.id}`} className="project-collection-title">{group.title}</h2>
        <div className="print-wall print-wall-hover"><ul className="print-row">{group.projects.map(project => <ProjectPrint key={project.slug} project={project} lit={false} anchorId={`project-${project.slug}`} />)}</ul></div>
      </section>)}
    </div>
  </>;
}
