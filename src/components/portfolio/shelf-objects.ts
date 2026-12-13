import { bookshelfCategories, bookshelfTypeLabels, type BookshelfCategory, type BookshelfEntry, type BookshelfType } from "@/content/types";

/*
 * What the drawn Bookshelf draws for each entry (A2, author decision 12 December 2026): the field sets the object, and
 * within a field the type sets the thickness and the word at the foot. Nothing is random. A new category must choose
 * its own object here (the Record makes TypeScript insist), rather than borrow one: the archived per-type objects in
 * archive/components/bookshelf-by-type/ are the starting library. Styling: drawn-shelf.css.
 */
export type ShelfObject = "hardback" | "ledger" | "binder" | "paperback";
export const fieldObjects: Record<BookshelfCategory, ShelfObject> = {
  "ai-ml": "hardback",
  "data-finance": "ledger",
  software: "binder",
  society: "paperback",
};

// Heights are one per field, so each field reads as a set; widths by type, with a floor per object so its label fits.
const sizes: Record<ShelfObject, { height: number; base: number; widths: Partial<Record<BookshelfType, number>> }> = {
  hardback: { height: 212, base: 30, widths: { book: 46, paper: 42, tool: 36, video: 32, article: 28, other: 26 } },
  ledger: { height: 204, base: 44, widths: { book: 48 } },
  binder: { height: 196, base: 40, widths: { paper: 44, book: 46 } },
  paperback: { height: 176, base: 30, widths: { essay: 26, video: 32, other: 34 } },
};

export interface ShelfItem {
  entry: BookshelfEntry;
  object: ShelfObject;
  width: number;
  height: number;
  /** What the spine says: the author's spine title, else the title up to its first colon, else the whole title. */
  title: string;
  /** Small caps beside the title on wide hardbacks, from the source (e.g. "Yang et al.", "NVlabs"); may be empty. */
  credit: string;
  /** A paper's arXiv number, read from its URL, for the call label on hardbacks. */
  call?: [string, string];
  /** The type, printed at the foot (hardback papers carry the call label instead). */
  kind: string;
  /** First of its field on the shelf (a small gap separates fields). */
  fieldStart: boolean;
}

export function spineTitle(entry: BookshelfEntry) {
  if (entry.spine) return entry.spine;
  const colon = entry.title.indexOf(": ");
  return colon > 0 ? entry.title.slice(0, colon) : entry.title;
}

/** A short credit from the author-supplied source: "Chenyang Yang et al., arXiv" gives "Yang et al.", "VectifyAI on
 *  GitHub" gives "VectifyAI"; pairs of authors and long names give nothing rather than something cut short. */
export function spineCredit(source: string) {
  const name = source.replace(/,\s*(arXiv|Hugging Face Papers)$/, "").replace(/ on (GitHub|LinkedIn)$/, "").trim();
  const etAl = name.match(/(\S+) et al\.$/);
  if (etAl) return `${etAl[1]} et al.`;
  return name.includes(" and ") || name.length > 16 ? "" : name;
}

/** arXiv numbers from arXiv and Hugging Face paper links (Hugging Face uses the arXiv number). */
export function arxivNumber(url: string): [string, string] | undefined {
  const match = url.match(/^https:\/\/(?:arxiv\.org\/(?:abs|pdf)|huggingface\.co\/papers)\/(\d{4})\.(\d{4,5})/);
  return match ? [match[1], match[2]] : undefined;
}

/** The objects for `entries` (newest first), standing together by field in the fixed category order. */
export function shelfItems(entries: BookshelfEntry[]): ShelfItem[] {
  const ordered = bookshelfCategories.flatMap(category => entries.filter(entry => entry.category === category));
  return ordered.map((entry, i) => {
    const object = fieldObjects[entry.category], size = sizes[object];
    const width = size.widths[entry.type] ?? size.base;
    const call = object === "hardback" && entry.type === "paper" ? arxivNumber(entry.url) : undefined;
    return {
      entry, object, width, height: size.height, title: spineTitle(entry),
      credit: object === "hardback" && width >= 36 ? spineCredit(entry.source) : "",
      call, kind: call ? "" : bookshelfTypeLabels[entry.type],
      fieldStart: i > 0 && ordered[i - 1].category !== entry.category,
    };
  });
}

// Horizontal space, matching drawn-shelf.css: the 2px gap between objects, 6px between fields, and the row's padding
// (8px left, 18px right) and bookend (5px with its 8px margin).
const gap = 2, fieldGap = 6, rowChrome = 8 + 18 + 13;

/** The width of a single row of these objects, bookend and padding included. */
export function rowWidth(items: ShelfItem[]) {
  return items.reduce((width, item, i) => width + item.width + (i ? gap + (item.fieldStart ? fieldGap : 0) : 0), rowChrome);
}

/** The homepage shelf's width in the 1120px column (beside the pinned essay); narrower screens scroll it sideways. */
export const homeShelfRoom = 512;

/** A mix for the homepage until the author marks highlights: the newest from each field in turn (then the next newest
 *  from each, and so on), as many as fit one row of `room` pixels, standing by field as usual. Deterministic, so the
 *  server and the browser draw the same shelf. */
export function bookshelfMix(entries: BookshelfEntry[], room = homeShelfRoom) {
  const fields = bookshelfCategories.map(category => entries.filter(entry => entry.category === category));
  const turns: BookshelfEntry[] = [];
  for (let round = 0; turns.length < entries.length; round++) for (const field of fields) if (field[round]) turns.push(field[round]);
  let count = turns.length;
  while (count > 1 && rowWidth(shelfItems(turns.slice(0, count))) > room) count--;
  const chosen = new Set(turns.slice(0, count));
  return entries.filter(entry => chosen.has(entry));
}
