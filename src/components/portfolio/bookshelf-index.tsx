"use client";

import { useState } from "react";
import {
  bookshelfCategories,
  bookshelfCategoryLabels,
  type BookshelfEntry,
} from "@/content/types";
import BookshelfRow, { bookshelfEmptyText } from "./bookshelf-row";
import DrawnShelf from "./drawn-shelf";
import { fieldObjects } from "./shelf-objects";

// The Bookshelf on /reading: the drawn shelves of everything read, then the list in columns, grouped by field in
// shelf order (newest first within each; no filters, at the author's request of 2 December 2026). Shelf and list are
// linked: pointing at a spine lights its row; pointing at (or focusing) a row lifts its spine. Each group heading
// carries a small drawing of its field's object, so the list doubles as the key. Phones show the list alone.
export default function BookshelfIndex({
  entries,
}: {
  entries: BookshelfEntry[];
}) {
  const [active, setActive] = useState<{
    url: string;
    from: "shelf" | "list";
  } | null>(null);
  if (!entries.length)
    return <p className="bookshelf-empty">{bookshelfEmptyText}</p>;
  const categories = bookshelfCategories.filter((category) =>
    entries.some((entry) => entry.category === category),
  );
  return (
    <>
      <DrawnShelf
        entries={entries}
        variant="index"
        lifted={active?.from === "list" ? active.url : null}
        onPoint={(url) => setActive(url ? { url, from: "shelf" } : null)}
        idle={
          <>
            Stuff I&rsquo;ve been reading or watching
            <span className="drawn-shelf-hint-touch">.</span>
          </>
        }
      />
      <div className="bookshelf-columns">
        {categories.map((category) => {
          const rows = entries.filter((entry) => entry.category === category);
          return (
            <section
              key={category}
              className="bookshelf-group"
              aria-labelledby={`bookshelf-${category}`}
            >
              <h2
                id={`bookshelf-${category}`}
                className="bookshelf-group-title"
              >
                <span
                  className={`bookshelf-field-icon is-${fieldObjects[category]}`}
                  aria-hidden="true"
                />
                {bookshelfCategoryLabels[category]}
                <span className="bookshelf-group-count">
                  {rows.length}
                  <span className="sr-only">
                    {" "}
                    {rows.length === 1 ? "entry" : "entries"}
                  </span>
                </span>
              </h2>
              <ul className="bookshelf-list">
                {rows.map((entry) => (
                  <li key={entry.url}>
                    <BookshelfRow
                      entry={entry}
                      active={
                        active?.from === "shelf" && active.url === entry.url
                      }
                      onPoint={(url) =>
                        setActive(url ? { url, from: "list" } : null)
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
