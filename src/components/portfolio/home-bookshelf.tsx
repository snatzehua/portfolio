"use client";

import type { BookshelfEntry } from "@/content/types";
import { bookshelfEmptyText } from "./bookshelf-row";
import DrawnShelf from "./drawn-shelf";

/** The homepage shelf: the author's highlights, or a mix across fields until any are marked (home-writing.tsx picks
 *  them). The objects and their rules are shared with /reading (drawn-shelf.tsx). */
export default function HomeBookshelf({ entries }: { entries: BookshelfEntry[] }) {
  if (!entries.length) return <div className="drawn-shelf drawn-shelf-empty">
    <div className="drawn-shelf-books" aria-hidden="true"><span className="drawn-shelf-bookend" /><span className="drawn-shelf-bookend" /></div>
    <div className="drawn-shelf-plank" aria-hidden="true" />
    <p className="bookshelf-empty">{bookshelfEmptyText}</p>
  </div>;
  return <DrawnShelf entries={entries} variant="home" idle={<>Some stuff I&rsquo;ve been reading.</>}
    touchLink={{ href: "/reading", label: "Bookshelf: some stuff I've been reading. Open Reading for the full list" }} />;
}
