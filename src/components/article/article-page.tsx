import { Link } from "next-view-transitions";
import Image from "next/image";
import { PaperHeader } from "@/components/portfolio/section-header";
import ArticleBody, { RichText } from "./article-body";
import { formatDate, type ArticleSection } from "@/content/types";
import type { ReactNode } from "react";
import ProjectQuickNav from "./project-quick-nav";
import ExternalLink from "@/components/portfolio/external-link";
import { readTimeLabel } from "@/content/writing-read-time";
import AiBadge from "./ai-badge";

export default function ArticlePage({ kind, title, subtitle, published, intro, tags, sections, facts, links, cover, aiGenerated }: {
  kind: "projects" | "writing";
  title: string;
  subtitle?: string;
  /** Writing only: the publication date (YYYY-MM or YYYY-MM-DD), shown with the read time under the title. */
  published?: string;
  intro: string;
  tags: string[];
  sections: ArticleSection[];
  facts?: { label: string; value: ReactNode }[];
  links?: { label: string; href: string }[];
  cover?: { src: string; alt: string; width: number; height: number };
  /** Shows the AI-generated disclosure at the top of the article. */
  aiGenerated?: boolean;
}) {
  const backHref = `/${kind}`;
  const label = kind === "projects" ? "Projects" : "Writing";
  const isProject = kind === "projects";
  const hasQuickNav = isProject && sections.length > 1;
  // Project covers sit at the top of the reading column, beside the quick navigation (author's request, 1 December 2026),
  // at their full 8:3 shape (restored 4 December 2026).
  const columnHero = cover ? <figure className="article-hero-column"><Image src={cover.src} alt={cover.alt} fill sizes="(max-width: 1050px) 94vw, 760px" quality={90} priority /></figure> : null;
  // The AI disclosure sits between the cover and the write-up (author request, 21 December 2026).
  const badge = aiGenerated ? <AiBadge /> : null;
  return (
    <article className={`detail-page ${isProject ? "project-detail" : "writing-detail"}${hasQuickNav ? " project-detail-with-navigation" : ""}`}>
      <PaperHeader className="article-header">
        <Link href={backHref} className="back-link section-header-back"><span aria-hidden="true">←</span> Back to {label}</Link>
        <h1>{title}</h1>
        {subtitle && <p className="article-subtitle">{subtitle}</p>}
        {/* Writing: date and read time, a fine rule, then the opening paragraph as the lead into the text; topics close the article. */}
        {!isProject && <p className="meta-line article-meta">{published && <time dateTime={published}>{formatDate(published)}</time>}<span>{readTimeLabel({ body: intro, sections })}</span></p>}
        <p className="article-intro"><RichText text={intro} /></p>
        {isProject && (
          <dl className="project-facts">
            {facts?.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            {!!tags.length && <div className="project-topics"><dt>Tools &amp; topics</dt><dd className="tag-list">{tags.map((tag) => <span key={tag}>{tag}</span>)}</dd></div>}
          </dl>
        )}
        {!!links?.length && <div className="article-links">{links.map((link) => <ExternalLink key={link.href} href={link.href} className={isProject ? "button" : undefined}>{link.label}</ExternalLink>)}</div>}
      </PaperHeader>
      <div className="article-layout">
        {hasQuickNav ? <div className="project-reading-layout"><ProjectQuickNav sections={sections.map(({ id, title, navTitle }) => ({ id, title, navTitle }))} /><div className="project-reading-column">{columnHero}{badge}<ArticleBody sections={sections} /></div></div> : <>{columnHero}{badge}<ArticleBody sections={sections} /></>}
      </div>
      {!isProject && !!tags.length && <p className="tag-list article-topics"><span className="sr-only">Topics: </span>{tags.map((tag) => <span key={tag}>{tag}</span>)}</p>}
      <footer className="article-footer"><Link href={backHref} className="back-link"><span aria-hidden="true">←</span> Back to {label}</Link></footer>
    </article>
  );
}
