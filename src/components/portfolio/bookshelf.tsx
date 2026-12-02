import { bookshelfCategoriesIn } from "@/content/bookshelf";
import { bookshelfCategoryLabels, type BookshelfEntry } from "@/content/types";
import BookshelfRow, { bookshelfEmptyText } from "./bookshelf-row";

// Everything here has been read. The list is loosely grouped by broad field (newest first within each), with no
// filter controls (removed at the author's request, 2 December 2026).
export default function Bookshelf({ entries }: { entries: BookshelfEntry[] }) {
  if (!entries.length) return <p className="bookshelf-empty">{bookshelfEmptyText}</p>;
  return <>
    {bookshelfCategoriesIn(entries).map(category => <section key={category} className="bookshelf-group" aria-labelledby={`bookshelf-${category}`}>
      <h3 id={`bookshelf-${category}`} className="bookshelf-group-title">{bookshelfCategoryLabels[category]}</h3>
      <ul className="bookshelf-list">
        {entries.filter(entry => entry.category === category).map(entry => <li key={entry.url}><BookshelfRow entry={entry} /></li>)}
      </ul>
    </section>)}
  </>;
}
