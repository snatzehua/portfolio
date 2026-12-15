import Image from "next/image";
import { Link } from "next-view-transitions";
import { getProject } from "@/content/projects";
import { toProjectCard } from "@/content/project-cards";
import { selectedProjectSlugs } from "@/content/project-collections";
import HomeAbout from "./home-about";
import HomePasses from "./home-passes";
import HomeProjects from "./home-projects";
import HomeWriting from "./home-writing";

export default function HomeOverview() {
  const selected = selectedProjectSlugs.flatMap((slug) => {
    const project = getProject(slug);
    return project ? [toProjectCard(project)] : [];
  });
  return <div className="home-overview">
    {/* The intro: the polaroid beside the handwritten name, over a faded Japan landscape. The version from before the
        "physical room" (restored at the author's request, 13 December 2026; the room's taped polaroid and mounted print
        are in commit 41a9282). Styles in home.css. */}
    <header className="home-intro" id="intro">
      <div className="intro-backdrop" aria-hidden="true"><Image src="/images/IMG_3726.webp" alt="" fill sizes="(max-width: 600px) 100vw, 900px" /></div>
      <Image className="intro-polaroid" src="/images/polaroid_pfp_edited.png" alt="Kieran holding a white dog in a polaroid photograph" width={377} height={593} sizes="(max-width: 600px) 76px, 150px" priority />
      <div className="intro-copy">
        <div className="intro-identity">
          <h1 className="intro-name">Kieran Ho</h1>
          <p className="intro-subtitle">FINAL YEAR BUSINESS ANALYTICS STUDENT</p>
        </div>
      </div>
    </header>
    <HomeAbout />
    <HomeProjects projects={selected} />
    <HomeWriting />
    <div className="home-notes home-notes-background">
      <section id="experience" aria-labelledby="overview-experience"><div className="home-section-heading"><h2 id="overview-experience">Background</h2><Link className="text-link" href="/experience">Experience & education <span aria-hidden="true">→</span></Link></div><HomePasses /></section>
    </div>
    <section className="home-lifestyle" id="lifestyle" aria-labelledby="overview-lifestyle">
      <Link className="lifestyle-banner" href="/lifestyle">
        <Image src="/images/path.jpg" alt="A stone path winding through a quiet forest" fill sizes="(max-width: 1200px) 94vw, 1120px" />
        <div className="lifestyle-banner-copy"><h2 id="overview-lifestyle">Outside the screen</h2><p>What I do in my spare time</p><span>Lifestyle <span aria-hidden="true">→</span></span></div>
      </Link>
    </section>
  </div>;
}
