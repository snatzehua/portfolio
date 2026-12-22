export type Section = "projects" | "experience" | "writing" | "reading" | "lifestyle";

export interface DiagramBlock {
  type: "diagram";
  title: string;
  steps: { label: string; detail: string }[];
  caption: string;
}

export type ContentBlock =
  | { type: "text"; content: string }
  | { type: "image"; src: string; alt?: string; caption?: string; width?: "full" | "half"; technical?: boolean; dimensions?: { width: number; height: number } }
  | { type: "latex"; content: string; caption?: string }
  | DiagramBlock;

export interface ArticleSection { id: string; title: string; hideTitle?: boolean; navTitle?: string; blocks: ContentBlock[] }

export const projectStatuses = ["In progress", "Completed", "Paused", "Archived"] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

export interface Project {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  period: string;
  role: string;
  status: ProjectStatus;
  tags: string[];
  cover: string;
  coverAlt: string;
  repository?: string;
  demo?: string;
  outcome: string;
  /** The write-up was drafted by AI from the project's sources; the article shows the AI-generated badge at its top. */
  aiGenerated?: true;
  sections: ArticleSection[];
}

export interface WritingEntry {
  slug: string;
  title: string;
  subtitle?: string;
  publishedAt: string;
  period: string;
  summary: string;
  pinned?: boolean;
  banner?: string;
  bannerAlt?: string;
  body: string;
  sections: ArticleSection[];
  tags: string[];
}

export const bookshelfTypes = ["paper", "article", "essay", "video", "podcast", "book", "tool", "other"] as const;
export type BookshelfType = (typeof bookshelfTypes)[number];
export const bookshelfTypeLabels: Record<BookshelfType, string> = {
  paper: "Paper", article: "Article", essay: "Essay", video: "Video", podcast: "Podcast", book: "Book", tool: "Tool", other: "Other",
};

/** Broad fields that loosely group the Bookshelf, in display order. */
export const bookshelfCategories = ["ai-ml", "data-finance", "software", "society"] as const;
export type BookshelfCategory = (typeof bookshelfCategories)[number];
export const bookshelfCategoryLabels: Record<BookshelfCategory, string> = {
  "ai-ml": "AI & ML", "data-finance": "Data & finance", software: "Software engineering", society: "Society & ideas",
};

/**
 * Something the author has read (or watched/listened to) on the Writing tab's Bookshelf. Everything on the shelf is
 * finished; there is no reading status. `addedAt` (YYYY-MM-DD) sorts newest first and is shown as the date added.
 */
export interface BookshelfEntry {
  title: string;
  url: string;
  source: string;
  type: BookshelfType;
  category: BookshelfCategory;
  addedAt: string;
  /** The author's pick for the homepage shelf, which draws only highlights (at most 12) once any are marked. */
  highlight?: true;
  /** A short title for the drawn spine, written by the author (at most 60 characters). Without it the spine shows the
   *  title up to its first colon, or the whole title. */
  spine?: string;
}

export function newestFirst<T extends { publishedAt: string }>(entries: T[]): T[] {
  return [...entries].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-SG", {
    month: "short", year: "numeric",
    ...(date.length > 7 ? { day: "numeric" as const } : {}),
    timeZone: "UTC",
  }).format(new Date(`${date.length === 7 ? `${date}-01` : date}T00:00:00Z`));
}
