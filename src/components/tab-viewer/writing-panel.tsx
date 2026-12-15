import SectionHeader from "@/components/portfolio/section-header";
import HashRedirect from "@/components/portfolio/hash-redirect";
import Image from "next/image";
import { Link } from "next-view-transitions";
import { writingEntries } from "@/content/writing";
import { writingExcerpt } from "@/content/writing-excerpt";
import { readTimeLabel } from "@/content/writing-read-time";
import { formatDate, type WritingEntry } from "@/content/types";

/** A card's date and estimated read time, above its title. */
function CardMeta({ entry }: { entry: WritingEntry }) {
  return <p className="meta-line"><time dateTime={entry.publishedAt}>{formatDate(entry.publishedAt)}</time><span>{readTimeLabel(entry)}</span></p>;
}

/** A puzzle's own grid: the first image in its write-up (both open with the bare puzzle; the banners are screenshots of
 *  the puzzle's web page, with its publisher's branding, so they aren't used here). */
function puzzleGrid(entry: WritingEntry) {
  for (const section of entry.sections) for (const block of section.blocks) if (block.type === "image") return block.src;
  return undefined;
}

const thinking = writingEntries.filter(entry => !entry.tags.includes("Puzzles"));
const extras = writingEntries.filter(entry => entry.tags.includes("Puzzles"));

// Layout: the author's writing on the left and Extras (puzzles) on the right; on phones, writing then extras. Each
// puzzle is a row between fine rules, its own grid faded in behind the right of the row (author request, 14 December 2026). The
// Bookshelf that ran below both became its own section, /reading, on 13 December 2026 (author request); old
// /writing#bookshelf links are sent there.
export default function WritingPanel() {
  return (
    <div className="section-page">
      <SectionHeader section="writing" title="Writing" headingId="writing-heading" />
      <div className="writing-columns">
        <section className="writing-group" aria-labelledby="group-Essays">
          <h2 id="group-Essays">Essays</h2>
          {thinking.map(entry => (
            <Link key={entry.slug} id={`article-${entry.slug}`} href={`/writing/${entry.slug}`} className="writing-card">
              <CardMeta entry={entry} />
              <h3>{entry.title}</h3>
              <p className="writing-card-excerpt">{writingExcerpt(entry)}</p>
              <span className="card-action">Read article <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </section>
        <div className="writing-side">
          {extras.length > 0 && (
            <section className="writing-group writing-extras" aria-labelledby="group-Extras">
              <h2 id="group-Extras">Extras</h2>
              <div className="writing-extras-grid">
                {extras.map(entry => {
                  const grid = puzzleGrid(entry);
                  return <Link key={entry.slug} id={`article-${entry.slug}`} href={`/writing/${entry.slug}`} className="writing-card writing-extra">
                    {grid && <span className="writing-extra-grid" aria-hidden="true"><Image src={grid} alt="" fill sizes="320px" /></span>}
                    {entry.subtitle ? <>
                      <h3 className="writing-puzzle-name">{entry.subtitle}</h3>
                      <p className="meta-line writing-puzzle-meta"><span>{entry.title}</span><span>{readTimeLabel(entry)}</span></p>
                    </> : <>
                      <CardMeta entry={entry} />
                      <h3>{entry.title}</h3>
                      <p className="writing-card-excerpt">{writingExcerpt(entry)}</p>
                    </>}
                  </Link>;
                })}
              </div>
            </section>
          )}
        </div>
      </div>
      <HashRedirect hash="bookshelf" to="/reading" />
    </div>
  );
}
