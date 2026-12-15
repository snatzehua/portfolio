import {
  bookshelfTypeLabels,
  formatDate,
  type BookshelfEntry,
} from "@/content/types";

export const bookshelfEmptyText =
  "List of interesting articles I've discovered. Nothing on the shelf yet.";

/** One shelf entry: the whole row is a single external link (no nested links). On /reading, `active` lights the row
 *  while its spine is pointed at, and `onPoint` reports the row being pointed at so its spine can lift. */
export default function BookshelfRow({
  entry,
  showDate = true,
  active = false,
  onPoint,
}: {
  entry: BookshelfEntry;
  showDate?: boolean;
  active?: boolean;
  onPoint?: (url: string | null) => void;
}) {
  return (
    <a
      className={`bookshelf-row${active ? " is-active" : ""}`}
      href={entry.url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={onPoint && (() => onPoint(entry.url))}
      onMouseLeave={onPoint && (() => onPoint(null))}
      onFocus={onPoint && (() => onPoint(entry.url))}
      onBlur={onPoint && (() => onPoint(null))}
    >
      <span className="bookshelf-row-title">
        {entry.title} <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
      <span className="meta-line bookshelf-row-meta">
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
