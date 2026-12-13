import Image from "next/image";
import { Link } from "next-view-transitions";
import { getProject } from "@/content/projects";
import { toProjectCard } from "@/content/project-cards";
import { selectedProjectSlugs } from "@/content/project-collections";
import { experienceEntries } from "@/components/tab-viewer/entries/experience-entries";
import HomeProjects from "./home-projects";
import HomeWriting from "./home-writing";

export default function HomeOverview() {
  const selected = selectedProjectSlugs.flatMap((slug) => {
    const project = getProject(slug);
    return project ? [toProjectCard(project)] : [];
  });
  const experience = experienceEntries.filter((entry) => entry.isCurrent).sort((a, b) => (b.startYear ?? 0) - (a.startYear ?? 0))[0];
  return <div className="home-overview">
    {/* The intro as objects on the wall (13 December 2026): the polaroid taped up by its top (the tape is .taped-note's,
        on the pin that doesn't tip), its shadows on the wall behind it, and the Japan landscape as a mounted print beside
        the name (below it under 1051px). Styles in home.css. */}
    <header className="home-intro" id="intro">
      <div className="intro-pin taped-note">
        <span className="intro-shadow" aria-hidden="true" />
        <span className="intro-shadow-lift" aria-hidden="true" />
        <div className="intro-polaroid">
          <Image className="intro-photo" src="/images/polaroid_pfp_edited.png" alt="Kieran holding a white dog in a polaroid photograph" width={377} height={593} sizes="(max-width: 600px) 76px, 150px" priority />
          <span className="intro-curl" aria-hidden="true" />
        </div>
      </div>
      <div className="intro-copy">
        <div className="intro-identity">
          <h1 className="intro-name">Kieran Ho</h1>
          <p className="intro-subtitle">FINAL YEAR BUSINESS ANALYTICS STUDENT</p>
        </div>
      </div>
      <div className="intro-print" aria-hidden="true">
        <div className="intro-print-photo"><Image src="/images/IMG_3726.webp" alt="" fill sizes="(max-width: 600px) calc(100vw - 134px), 440px" priority /></div>
      </div>
    </header>
    <HomeProjects projects={selected} />
    <HomeWriting />
    <div className="home-notes home-notes-background">
      <section id="experience" aria-labelledby="overview-experience"><div className="home-section-heading"><h2 id="overview-experience">Background</h2><Link className="text-link" href="/experience">Experience & education <span aria-hidden="true">→</span></Link></div>{experience && <div className="home-current-role"><Image src={experience.image} alt="" width={44} height={44} /><div><p className="small-label">Current role</p><h3>{experience.title}</h3><p>{experience.subtitle}</p></div></div>}</section>
    </div>
    <section className="home-lifestyle" id="lifestyle" aria-labelledby="overview-lifestyle">
      <Link className="lifestyle-banner" href="/lifestyle">
        <Image src="/images/path.jpg" alt="A stone path winding through a quiet forest" fill sizes="(max-width: 1200px) 94vw, 1120px" />
        <div className="lifestyle-banner-copy"><h2 id="overview-lifestyle">Outside the screen</h2><p>What I do in my spare time</p><span>Lifestyle <span aria-hidden="true">→</span></span></div>
      </Link>
    </section>
  </div>;
}
