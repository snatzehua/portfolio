import { Link } from "next-view-transitions";
import { writingEntries } from "@/content/writing";
import { formatDate, type WritingEntry } from "@/content/types";
import { writingExcerpt } from "@/content/writing-excerpt";
import { readTimeLabel } from "@/content/writing-read-time";
import { bookshelfEntries, bookshelfHighlights } from "@/content/bookshelf";
import HomeBookshelf from "./home-bookshelf";
import HomeShelfLight from "./home-shelf-light";
import { bookshelfMix } from "./shelf-objects";
import "./writing-section.css";

// The pinned note and the homepage shelf as objects in the room (13 December 2026). The note hangs from its tape on the
// wall (.writing-section-pin); its shadows are drawn on the wall behind it (.writing-section-shadow, with the curl's own
// shadow inside it) rather than on the note, so they stay on the wall while it lifts. The shelf is lit by the pointer
// (HomeShelfLight); its wear and contact shadows are CSS only (writing-section.css).
function EntryMeta({ entry }: { entry: WritingEntry }) {
  return <p className="writing-idea-meta meta-line">
    <span>{entry.pinned ? "Pinned" : "Writing"}</span>
    <time dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time>
    <span>{readTimeLabel(entry)}</span>
  </p>;
}

export default function HomeWriting() {
  const homepageEntries = writingEntries.filter(entry => !entry.tags.includes("Puzzles"));
  const featured = homepageEntries.find(entry => entry.pinned) ?? homepageEntries[0];
  if (!featured) return null;
  // The shelf draws the author's highlights; until any are marked, a mix: the newest from each field in turn, as many
  // as fit the row.
  const shelf = bookshelfHighlights.length > 0 ? bookshelfHighlights : bookshelfMix(bookshelfEntries);
  return <section className="home-writing-section" id="writing" aria-labelledby="overview-writing">
    <div className="home-section-heading">
      <h2 id="overview-writing">Writing</h2>
    </div>
    <div className="writing-section-grid">
      {/* The note is centred on the shelf beside it (.writing-section-stage); "All writing" under it lines up with
          "All reading" under the shelf. */}
      <div className="writing-section-main">
        <div className="writing-section-stage">
          <div className="writing-section-pin">
            <Link className="taped-note writing-section-feature writing-preview" href={`/writing/${featured.slug}`} aria-labelledby={`preview-${featured.slug}`}>
              <EntryMeta entry={featured} />
              <h3 id={`preview-${featured.slug}`}>{featured.title}</h3>
              <p className="writing-section-excerpt">{writingExcerpt(featured)}</p>
              <span className="card-action">Read article <span aria-hidden="true">→</span></span>
            </Link>
            <span className="writing-section-shadow" aria-hidden="true"><span className="writing-section-curl" /></span>
          </div>
        </div>
        <Link className="text-link writing-section-more" href="/writing">All writing <span aria-hidden="true">→</span></Link>
      </div>
      {/* The drawn shelf carries no visible heading; "All reading" under it leads to the full Bookshelf on /reading (its
          own section since 13 December 2026), whose Overview link comes back here (#reading). */}
      <section className="writing-section-side home-bookshelf" id="reading" aria-label="Bookshelf">
        <HomeShelfLight><HomeBookshelf entries={shelf} /></HomeShelfLight>
        <Link className="text-link home-bookshelf-more" href="/reading">All reading <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  </section>;
}
