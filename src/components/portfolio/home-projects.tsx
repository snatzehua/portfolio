"use client";

import Image from "next/image";
import { Link } from "next-view-transitions";
import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from "react";
import type { ProjectCardData } from "./project-card";
import "./home-projects.css";

/*
 * Homepage Projects (13 December 2026, from the "physical room" prototype): the selected projects as framed prints hung
 * on a wall. The rotation pauses on hover over the prints, focus in the section, offscreen or hidden tab, and reduced
 * motion (static on the first phrase). Each print hangs on two steel cables from a gallery rail and carries a picture light;
 * the rotating "Looking into" phrase turns on a three-sided drum and switches on the light over the matching print.
 * Pointing at a print (mouse) or focusing it from the keyboard turns the drum to it, so its light comes on; the
 * rotation stays paused meanwhile. The drum always turns forward: `turn` only grows, and the phrase is turn % 3.
 * Styles in home-projects.css. /projects keeps the shared ProjectCard.
 */
const interests = [
  { label: "alternative data", slug: "crop-yield-research" },
  { label: "AI assistants", slug: "room" },
  { label: "algorithm design", slug: "please-help-me" },
];

const coverSizes = "(max-width: 600px) 84vw, (max-width: 900px) 40vw, 320px";

export default function HomeProjects({ projects }: { projects: ProjectCardData[] }) {
  const [turn, setTurn] = useState(0);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const section = useRef<HTMLElement>(null);
  const active = turn % interests.length;
  const interest = interests[active];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !visible || hovered || focused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setTurn((current) => current + 1);
    }, 1500);
    return () => window.clearInterval(timer);
  }, [reducedMotion, visible, hovered, focused]);

  // Turn the drum forward to a project's phrase (one or two faces). Reduced motion keeps the first phrase.
  const showProject = useCallback((slug: string) => {
    const target = interests.findIndex((item) => item.slug === slug);
    if (target < 0 || reducedMotion) return;
    setTurn((current) => current + (target - (current % interests.length) + interests.length) % interests.length);
  }, [reducedMotion]);

  const turnStyle = { "--home-projects-turn": turn } as CSSProperties;
  return <section
    ref={section}
    className="home-projects"
    id="projects"
    aria-labelledby="overview-projects"
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
    }}
  >
    <div className="home-section-heading">
      <h2 id="overview-projects" className="project-interest-heading" aria-label="Looking into alternative data, AI assistants, and algorithm design">
        <span>Looking into</span>
        <span className="home-projects-drum" aria-hidden="true">
          {interests.map((item) => <span key={item.slug} className="home-projects-drum-sizer">{item.label}</span>)}
          <span className="home-projects-drum-rotor" style={turnStyle}>
            {interests.map((item, i) => <span
              key={item.slug}
              className="home-projects-drum-face"
              data-front={i === active || undefined}
              style={{ "--home-projects-turn": turn, "--home-projects-face": i } as CSSProperties}
            >{item.label}</span>)}
          </span>
        </span>
      </h2>
      <Link className="text-link" href="/projects">All projects <span aria-hidden="true">→</span></Link>
    </div>
    <div className="home-projects-wall">
      <div className="home-projects-rail" aria-hidden="true" />
      <ul className="home-projects-row" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        {projects.map((project, i) => <Print key={project.slug} project={project} lit={project.slug === interest.slug} priority={i === 0} onShow={showProject} />)}
      </ul>
    </div>
  </section>;
}

// One framed print and its label. Memoised, so a turn re-renders only the two prints whose light changes.
const Print = memo(function Print({ project, lit, priority, onShow }: { project: ProjectCardData; lit: boolean; priority: boolean; onShow: (slug: string) => void }) {
  const { image } = project;
  const onPointerEnter = (event: PointerEvent) => { if (event.pointerType === "mouse") onShow(project.slug); };
  const onFocus = (event: FocusEvent<HTMLAnchorElement>) => { if (event.currentTarget.matches(":focus-visible")) onShow(project.slug); };
  return <li className="home-projects-piece" data-lit={lit || undefined}>
    <Link href={project.href} className="home-projects-print" onPointerEnter={onPointerEnter} onFocus={onFocus}>
      <span className="home-projects-hanging" aria-hidden="true"><span className="home-projects-cable" /><span className="home-projects-cable" /></span>
      <span className="home-projects-pool" aria-hidden="true" />
      <span className="home-projects-lamp" aria-hidden="true"><span className="home-projects-lamp-lip" /></span>
      <span className="home-projects-frame">
        <span className="home-projects-frame-light" aria-hidden="true" />
        <span className="home-projects-mat">
          <span className="home-projects-mat-light" aria-hidden="true" />
          <span className="home-projects-bevel">
            <span className="home-projects-opening">
              <Image src={image.src} alt={image.alt} fill sizes={coverSizes} quality={90} className="home-projects-image" style={image.position ? { objectPosition: image.position } : undefined} priority={priority} />
              <span className="home-projects-dim" aria-hidden="true" />
            </span>
          </span>
        </span>
        <span className="home-projects-drop" aria-hidden="true" />
      </span>
      <div className="home-projects-label">
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <span className="card-action">View project <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  </li>;
});
