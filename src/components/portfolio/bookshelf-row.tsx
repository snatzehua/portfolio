import {
  bookshelfTypeLabels,
  formatDate,
  type BookshelfEntry,
} from "@/content/types";

export const bookshelfEmptyText =
  "List of interesting articles I've discovered. Nothing on the shelf yet.";

/** One shelf entry: the whole row is a single external link (no nested links). */
export default function BookshelfRow({
  entry,
  showDate = true,
}: {
  entry: BookshelfEntry;
  showDate?: boolean;
}) {
  return (
    <a
      className="bookshelf-row"
      href={entry.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="bookshelf-row-title">
        {entry.title} <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
      <span className="bookshelf-row-meta">
        <span>{entry.source}</span>
        <span className="bookshelf-row-type">
          {bookshelfTypeLabels[entry.type]}
        </span>
        {showDate && (
          <time dateTime={entry.addedAt}>{formatDate(entry.addedAt)}</time>
        )}
      </span>
    </a>
  );
}
