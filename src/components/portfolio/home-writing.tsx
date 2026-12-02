import { Link } from "next-view-transitions";
import { writingEntries } from "@/content/writing";
import { formatDate, type WritingEntry } from "@/content/types";
import { writingExcerpt } from "@/content/writing-excerpt";
import { bookshelfEntries } from "@/content/bookshelf";
import HomeBookshelf from "./home-bookshelf";
import "./writing-section.css";

function EntryMeta({ entry }: { entry: WritingEntry }) {
  return <p className="writing-idea-meta">
    <span>{entry.pinned ? "Pinned" : "Writing"}</span>
    <time dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time>
  </p>;
}

export default function HomeWriting() {
  const homepageEntries = writingEntries.filter(entry => !entry.tags.includes("Puzzles"));
  const featured = homepageEntries.find(entry => entry.pinned) ?? homepageEntries[0];
  if (!featured) return null;
  const shelf = bookshelfEntries.slice(0, 12);
  return <section className="home-writing-section home-writing-compact home-writing-paper" id="writing" aria-labelledby="overview-writing">
    <div className="writing-section-heading">
      <h2 id="overview-writing">Writing</h2>
      <Link className="text-link" href="/writing">All writing <span aria-hidden="true">→</span></Link>
    </div>
    <div className="writing-section-grid">
      <Link className="writing-section-feature writing-preview" href={`/writing/${featured.slug}`} aria-labelledby={`preview-${featured.slug}`}>
        <EntryMeta entry={featured} />
        <h3 id={`preview-${featured.slug}`}>{featured.title}</h3>
        <p className="writing-section-excerpt">{writingExcerpt(featured)}</p>
        <span className="card-action">View article <span aria-hidden="true">→</span></span>
      </Link>
      {/* The drawn shelf carries no visible heading; "All writing" leads to the full Bookshelf on /writing. */}
      <section className="writing-section-side home-bookshelf" aria-label="Bookshelf">
        <HomeBookshelf entries={shelf} total={bookshelfEntries.length} />
      </section>
    </div>
  </section>;
}
