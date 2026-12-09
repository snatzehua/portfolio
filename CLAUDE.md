# Repository guide

## Commands

Run from the repository root with npm and the committed `package-lock.json`: `npm install`, `npm run dev`, `npm run check:content`, `npm run typecheck`, `npm run build`, `npm run start`, `npm run test:editor`.

- Dev server: always 127.0.0.1:3100 (`npm run dev` sets it). Check `lsof -iTCP:3100 -sTCP:LISTEN` first and reuse a running server; otherwise start `npm run dev` in the background.
- Never run `npm run build` while the dev server is up: both write `.next`. If it happens: stop the server, `rm -rf .next`, restart.
- No unit-test framework: use the content validator, TypeScript, the production build and browser checks suited to the change.

## Working rules

- The approved baseline is the design locked in on 2026-11-14 (`output/playwright/redesign-home-desktop.png`, `-mobile.png`). Change it incrementally. Keep the polaroids and the visual system; don't bring back the rejected mockups, the sidebar, plywood or pegboard without a new request.
- Imports from `src/` use `@/`. Keep metadata, content and rendering separate. No MDX, CMS or database.
- Never invent facts: unknown project details stay marked as gaps, numerical claims link their evidence, text on drawn objects is only what the author supplied.
- Update `BACKLOG.md` as work progresses (one line per finished item; standing decisions live there).
- Project write-ups follow `docs/project-case-study-template.md`: audit sources, code, saved results and figures first; connect context, decisions, implementation and evidence; mark missing author rationale; review the whole narrative after additions.
- The résumé download was removed: don't restore the Drive proxy or a public PDF without a request.
- `archive/` holds earlier designs; it is excluded from TypeScript and not routed.

## Design system

- Warm off-white `#F7F5EF`, charcoal `#272B28`, deep green `#244F3E`; clear sans-serif; generous space, fine rules, open image/text layouts.
- The homepage h1 is the author's name, handwritten in green (Reenie Beanie). Navigation: Overview, then Projects, Writing, Background, Lifestyle (homepage sections in the same order).
- Section index pages (Projects, Writing, Background, Lifestyle) use the full `.portfolio-main` column (1120px) so headings align between views; article pages keep a narrower reading width.
- Polaroids: the homepage portrait, the forest banner's blacksmithing pair and Lifestyle photographs; section headers have none.
- Phones: grids collapse to one column. No fixed-height text containers, no image fades over project text; the forest banner text stays readable and its polaroids clear of its links.

## Architecture

- Next.js 15 App Router, React 19, TypeScript, Tailwind. Pages render on the server; client components handle active-route highlighting, home scroll memory, transitions and the native-dialog photo viewer.
- Routes: `/`, `/projects`, `/experience`, `/lifestyle`, `/writing`; `/projects/[slug]` and `/writing/[slug]` prerender registered entries and 404 otherwise. Keep existing URLs, anchors and Back links. Legacy `?section=` URLs redirect; home fragment anchors still work. Permanent redirects: `/projects/travla` → `/projects/travlah`, `/projects/local-calendar-assistant` → `/projects/please-help-me`, `/projects/systematic-portfolio` → `/projects`.
- `portfolio-frame.tsx` supplies the header (`site-header.tsx`), main and contact footer; `portfolio-shell.tsx` route spacing; shared styles in `portfolio/styles.css`; `section-header.tsx` is the shared unboxed header (`PaperHeader` is its compatibility export).
- Route changes crossfade in place over 200ms via `next-view-transitions` (`<ViewTransitions>` in `layout.tsx`; site links import `Link` from it; the dev-only editor keeps `next/link`). The browser holds the old frame until the new route renders (approved). The header's active underline (`view-transition-name: nav-indicator`) glides 220ms only while the header is on screen (`data-header-offscreen` on `<html>`). Timings use the `--motion-*` tokens on `.portfolio-shell`; reduced motion disables them. The phone menu is an explicit Menu/Close button that closes on navigation and supports Escape and focus return.
- The window is the only scroll container (no nested main scrolling). `scroll-memory.tsx` restores the home position before first paint; fragment navigation wins. Don't set `experimental.scrollRestoration`.

## Homepage (`home-overview.tsx`)

- Intro: polaroid beside the full introduction over a faint Japan landscape confined to the intro.
- Projects: `home-projects.tsx` rotates "Looking into" alternative data / AI assistants / algorithm design every 1.5s in clay brown, highlighting the matching card; no click control; pauses on card hover, section focus, offscreen/hidden and reduced motion (static then). Selected projects come from `selectedProjectSlugs` in `project-collections.ts`.
- Writing: the single pinned essay (`WritingEntry.pinned`) and the drawn Bookshelf of the 12 newest entries (`home-bookshelf.tsx`, rules in `docs/drawn-object-design.md`). The shelf has no visible heading (labelled "Bookshelf" for assistive technology); its caption gives the count and last-added date; "All writing" leads on.
- Then a compact Background section and the forest Lifestyle banner with the two blacksmithing polaroids.

## Projects

- One typed record per project in `src/content/projects/` plus an explicit index; `publishedAt` sorts (newest first) and is never displayed. Displayed periods are year-only (`YYYY` or ascending `YYYY–YYYY`), enforced by `project-dates.ts`, the validator and the editor. The Projects page groups curated collections (Research, Applications, Coursework, plus the homepage selection) from `project-collections.ts`.
- One `ProjectCard` everywhere (`details={false}` on the homepage hides period, WIP tag and role; `/projects` passes `anchorId`), each with its project's full 8:3 cover, uncropped, and no technology tags. Status stays validated metadata but is never rendered.
- Every project needs a 1600×600 `cover` and `coverAlt`, built by `scripts/generate-project-covers.mjs` from checked-in data (`scripts/project-cover-data/`). Read `docs/project-cover-designs.md` and `docs/project-banner-guide.md` before changing a cover: covers use the project's own material, carry no title, fill the full frame (outer bands show) and differ in technique from their neighbours.
- Detail pages: role, period and tools below the introduction, then optional source links (no outcome summary or contents list); the full cover at the top of the reading column beside a sticky quick-nav rail (a collapsible menu on small screens); navigation uses each section's `title` (keep stable `id`s). Text links accept `https://` or site paths. Technical images open in `diagram-viewer.tsx`. Preserve original source images and editorial gap markers.
- Public full write-ups are listed in `project-writeups.ts` (State of the Strait, CareerSphere, Please Help Me, Satellite crop forecasting, GDELT, Room); the rest show a WIP placeholder that describes the write-up, not the project, while their full drafts stay in source and editor previews. Changing either requires an explicit content decision.
- Claims stay tied to their evidence: GDELT keeps its negative confirmatory result separate from the later exploratory Sharpe comparison; Please Help Me separates six implemented candidate strategies from unmeasured real-world benefit; Satellite crop forecasting (phase one archived, no candidate promoted, private source) keeps maize t/ha separate from production-change percentage points, retrospective gains separate from availability-aware evidence, and the Bretagne 2022 failure visible. Results stay tied to strategy version, protocol and holdout limits. Authorship and source-visibility checks: `docs/local-project-inventory.md`.

## Writing and Bookshelf

- `src/content/writing/` holds one typed record per article plus an index. Article blocks (text, image, math) are defined in `src/content/types.ts` and rendered by `src/components/article/` (KaTeX); `src/content/media.ts` gives image dimensions; optimized writing images live in `public/images/writing/`; the original files stay in `public/images/` (and `public/images/grid/` for photos) even where nothing references them. Writing figures default to 85% of the reading column. `ArticleSection.hideTitle` serves continuous essays. Writing articles have no contents list.
- `/writing`: the author's writing on the left, grouped under category headings (no filters); Extras (puzzles) above the Bookshelf (`#bookshelf`) on the right; phones stack writing, extras, Bookshelf. Previews (homepage and archive) are two-line, full-area links derived by `writing-excerpt.ts`, which strips inline-link syntax. Exactly one entry is pinned. Sample ideas and the experimental layouts are dev-only at `?preview=writing`.
- Bookshelf data: `src/content/bookshelf.ts` (`BookshelfEntry`: title, https URL, source, `type` from `bookshelfTypes` (sets the drawn object), `category` from `bookshelfCategories`, ISO `addedAt`), newest first, validated by `check:content`. Everything on it has been read, so there are no notes or status. Never seed or invent entries. Rows are single external links (new tab, ↗) with no permalinks, copy buttons or URL filters. Not part of `/edit`.

## Background (`/experience`)

Experience and Education data live in `src/components/tab-viewer/entries/`. Both render as date-range rows sorted by end year (Present first), then start year, descending, with aligned logos; current rows have a green side rule and light tint. Anchors: `#work-experience`, `#education`.

## Lifestyle (`/lifestyle`)

- `src/components/lifestyle-journeys/`: full-screen chapters that slide over each other (`journey-scroller.tsx` sets `--enter`, `--p`, `--leave`). Live: Norway, Spain on foot ("Best Idea"), Amsterdam → Rome ("Worst Idea"). Shelved for now with their components kept: European favourites (sports bar; the older photo wall), Japan (Shibuya; a platform prototype), At the forge and the camera roll. Restore one by rendering it in `journeys.tsx` and removing its id from `shelved` in `scene.tsx`.
- Before changing a scene read `docs/drawn-object-design.md`: it holds the design language and the decisions per chapter. Each chapter frames its media through what the author was doing at the time; chapter copy is only author-supplied text (titles alone until the author supplies a line).
- Performance: the author notices lag. Scroll work is transform/opacity only, DOM-light; films loop muted only while their chapter is active (desktop, no reduced motion or data saver); the base style is the finished state, so reduced motion shows every scene complete. Photos open in `PhotoGallery`, films in a Watch dialog.

## Local editor (development only)

`/edit` and `/api/editor/projects` never run in production. Saving uses canonical project files, strict JSON parsing (no evaluation), revision checks, a per-file lock, atomic replacement and ignored `.local-content-backups/*.ts.bak`. Preserve image/diagram blocks and immutable source metadata. Project files must be exactly `import type { Project } from "../types";`, `const project: Project = {…};`, `export default project;` with no comments or other statements: one non-conforming file breaks the editor's project list. The picker/save toolbar stays sticky; there is no navigation-label input.
