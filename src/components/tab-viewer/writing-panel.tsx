import SectionHeader from "@/components/portfolio/section-header";
import Bookshelf from "@/components/portfolio/bookshelf";
import { Link } from "next-view-transitions";
import { writingEntries } from "@/content/writing";
import { bookshelfEntries } from "@/content/bookshelf";
import { writingExcerpt } from "@/content/writing-excerpt";
import { formatDate } from "@/content/types";

const thinking = writingEntries.filter(entry => !entry.tags.includes("Puzzles"));
const extras = writingEntries.filter(entry => entry.tags.includes("Puzzles"));

// Layout: the author's writing on the left; the right column holds Extras (puzzles) above the Bookshelf, so the
// puzzles stay visible as the shelf grows. On phones the order is writing, extras, Bookshelf.
export default function WritingPanel() {
  return (
    <div className="section-page">
      <SectionHeader section="writing" title="Writing" headingId="writing-heading" />
      <div className="writing-columns">
        <section className="writing-group" aria-labelledby="group-Thinking">
          <h2 id="group-Thinking" className="sr-only">Thinking</h2>
          {thinking.map(entry => (
            <Link key={entry.slug} id={`article-${entry.slug}`} href={`/writing/${entry.slug}`} className="writing-card">
              <time className="eyebrow" dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time>
              <h3>{entry.title}</h3>
              <p className="writing-card-excerpt">{writingExcerpt(entry)}</p>
            </Link>
          ))}
        </section>
        <div className="writing-side">
          {extras.length > 0 && (
            <section className="writing-group writing-extras" aria-labelledby="group-Extras">
              <h2 id="group-Extras">Extras</h2>
              <div className="writing-extras-grid">
                {extras.map(entry => (
                  <Link key={entry.slug} id={`article-${entry.slug}`} href={`/writing/${entry.slug}`} className="writing-card">
                    {entry.subtitle ? <>
                      <p className="writing-puzzle-name">{entry.subtitle}</p>
                      <h3 className="writing-puzzle-edition">{entry.title}</h3>
                    </> : <>
                      <time className="eyebrow" dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time>
                      <h3>{entry.title}</h3>
                      <p className="writing-card-excerpt">{writingExcerpt(entry)}</p>
                    </>}
                  </Link>
                ))}
              </div>
            </section>
          )}
          <section className="writing-group bookshelf" id="bookshelf" aria-labelledby="group-Bookshelf">
            <h2 id="group-Bookshelf">Bookshelf</h2>
            <Bookshelf entries={bookshelfEntries} />
          </section>
        </div>
      </div>
    </div>
  );
}
