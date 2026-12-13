import SectionHeader from "@/components/portfolio/section-header";
import BookshelfIndex from "@/components/portfolio/bookshelf-index";
import { bookshelfEntries } from "@/content/bookshelf";

// The Reading page (/reading): the Bookshelf of everything the author has read, its own section since 13 December 2026
// (author request; it was the last part of /writing). The drawn shelves, one per field, then the list in columns grouped
// by field (reading.css). On phones the list alone. The homepage keeps its shelf beside the pinned essay, linking here.
export default function ReadingPanel() {
  return (
    <div className="section-page">
      <SectionHeader section="reading" title="Reading" headingId="reading-heading" />
      <section className="bookshelf reading-bookshelf" id="bookshelf" aria-labelledby="reading-heading">
        <BookshelfIndex entries={bookshelfEntries} />
      </section>
    </div>
  );
}
