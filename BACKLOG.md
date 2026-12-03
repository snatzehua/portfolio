# Portfolio backlog

Updated: 2026-12-02

Purpose: make the portfolio easier to maintain and expand projects into case studies that show how decisions were made.

## How to use this log

- Add rough ideas to Inbox immediately; they do not need a full specification.
- Move an idea into Planned when its outcome is clear. Priorities below are recommendations, not commitments.
- Work on one item at a time. Mark it In progress, then Done with a date and commit reference when applicable.
- Keep completed items here. Git records file changes; this log records intent and what remains.
- Record decisions only when they affect future work, including why an alternative was rejected.

## Inbox

Add new ideas below, one per line:

- Expand Writing with Codeforces competitions and practice efforts once the author supplies the entries, dates, links, and any results.

## Planned

| ID | Priority | Item | Origin | Done when |
| --- | --- | --- | --- | --- |
| P01 | Next | Deepen project case studies with first-hand evidence | User requested deeper project explanations | The repository-grounded summaries are expanded with actual alternatives, experiments, failure cases, and concrete ownership; missing facts are supplied by the author. |
| P04 | Next | Finish the factual audit of project cards | Existing content needs author confirmation | Confirm individual contributions, exact dates, current status, and repository/demo visibility for the imported entries. GDELT now reflects its negative confirmatory result; no earlier outperformance claim remains. See the local project inventory. |
| P09 | Later | Improve media descriptions and education details | Follow-up from implementation | Replace generic photography alt text with scene descriptions; confirm GPA/year-of-study wording and any changed experience/education facts. |
| P10 | Next | Resolve the remaining public author-input notes | Application-readiness audit, 23 November 2026 | Supply the five missing personal-context answers or explicitly choose their public treatment. The reviewed portfolio was deployed and its public routes verified on 23 November 2026. |
| P11 | Next | Review the Writing layout and initial posts | Author requested a blog-style landing section, 23 November 2026 | Review the experimental index and reading layout separately from the published archive. The author approved “State of Affairs” as the first new reflection; keep sample ideas in the development preview. See `docs/writing-section-prototype.md`. |

## In progress

None.

## Done

- 2026-12-03: Leaning shelf item: on hover its back cover (`.shelf-item-side`) drew over the left neighbour, because hover lifted the leaning li (z-index 2) above the neighbour (z-index 1) and each li is a separate stacking context, so paint order, not 3D depth, decides. The leaning li now always sits beneath the other items (`z-index: -1` in the isolated list), hovered or not; only its bookend drops below it while it is tipped, and comes back up after the 220ms return (delayed z-index), so no mid-animation frame cuts across it. The rules do not depend on lean direction. Back covers are now patterned per type, generic and text-free, under the existing dimming: book cloth with a blind-stamped double frame, corner dots and a stamped lozenge (hardback); an abstract print of disc, ring, hatched band and rule in the publisher colour (paperback); ruled lines with a margin rule (paper stack); masthead band, soft-block photograph and a sideways barcode (magazine); ridged grips and a printed insert under a clear sleeve (video case); a striped J-card behind the clear case (cassette); grained board, a blank label holder and lit rivets (binder). Checked at 1440px and 390px: rest, mid-hover, full hover and mid-return (transitions paused at 50%), every type forced into the leaning slot (temporary, reverted), reduced motion (lean only), typecheck and content validator.
- 2026-12-02: Prototyped the Lifestyle journeys redesign as a development-only preview at `/lifestyle?preview=journeys` (`src/components/lifestyle-journeys/`); the live page is unchanged. Each journey is a full-screen scene that slides up over the last: Norway (a cabin window opens and you pass through it into the aurora), Amsterdam → Rome (coach ticket tears, route draws, film in a coach window, boot prints for Spain), European favourites (postcards dealt onto a tablecloth, each turns over to a handwritten note), Japan (a noren parts; vlog on a phone, stills as ema), the forge (prints drop onto a wire, lit from below, embers), then the camera roll as a polaroid string that drops in. Films sit inside objects with a Watch dialog; small clips may loop muted while their chapter is active (desktop, no reduced motion or data saver). Luggage-tag chapter guide. Media are stand-ins; copy marked Placeholder awaits the author. Checked: typecheck; desktop and phone scroll-through with no console errors; card flip, film dialog, ambient loop, chapter jump; reduced motion shows each scene finished with no animations.
- 2026-12-02: Replaced the 180ms page-entrance fade with a true route crossfade at the author's request: `next-view-transitions` 0.3.5 drives the View Transitions API (old and new page blend in place over 200ms, nothing moves; back/forward included), and the nav underline glides between tabs as a named transition element instead of a framer-motion `layoutId`. Removed `PageEntrance`. Checked: typecheck, content validator, production build; in Chrome, five tab navigations each started a view transition and ended with the indicator on the right tab, `/experience#education` landed at the 28px scroll margin, home scroll restored on Back (500px), reduced motion ran no animations, phone menu closed on navigation, no console errors.
- 2026-12-02: Refined view transitions (branch `refine-transitions`). Page entrance is a 180ms near-crossfade (opacity .001→1, 4px rise, ease cubic-bezier(.22,.61,.36,1)) started from a layout effect via the Web Animations API, with no exit and no navigation delay; Projects, Writing, Background and Lifestyle keep their section header steady and fade only the content below it. URLs with a fragment fade opacity only, so native fragment scrolling lands exactly (the old `settleFragment` correction is gone). Removed `experimental.scrollRestoration` (Pages Router only); `scroll-memory.tsx` now restores the home position before the first paint. The header has one active underline that slides between tabs (framer-motion `layoutId`, 220ms; no slide with reduced motion) and a lighter hover underline. Phone menu, photo and diagram dialogs and the quick-nav chevron gained small `@starting-style` transitions; motion tokens (`--motion-fast`, `--motion-base`, `--motion-ease`) replace hard-coded hover timings. Deleted the unused `page-transition/` and `hero-overlay/` components. Verified with Playwright (tab navigation, fragment landing, home scroll restore on link and Back, reduced motion, phone menu, dialogs).
- 2026-12-01: Homepage Bookshelf drawn as a shelf (`home-bookshelf.tsx`): up to 12 newest entries as book spines on a fine shelf rule, coloured by type from the site palette, sized deterministically from the URL, the last one leaning; hover/focus lifts a spine and shows its title, source and type below. Empty state is a bare shelf with bookends. Flat colour only, no wood texture.
- 2026-12-01: Shelf made more realistic: each type is its own object (hardback book, paperback essay, binder-clipped paper stack, magazine article, home-taped video cassette, audio cassette podcast, ring-binder tool, tied scroll for other links) on a painted plank with an L bookend. The leaning item pivots on its bottom-right corner, so it rests on the plank instead of clipping it. The caption now reads as a personal note.
- 2026-12-01: Removed the homepage shelf's "Bookshelf" heading and "Browse the shelf" link so it does not compete with the Writing heading; kept an accessible label. Empty shelf now keeps the full shelf height, so the plank does not move when the first entry is added.
- 2026-12-02: Bookshelf organised by broad field (required `category`: AI & ML, Data & finance, Software engineering, Society & ideas) instead of format filters. Read-only shelf: no status field and no per-link notes (author decision). /writing groups rows under field headings with field filters; the homepage clusters items by field (field gaps later removed at the author's request) and its caption shows the count and last-added date.
- 2026-12-02: Added 23 author-supplied links (tracking parameters removed; titles taken from each page). Two TikToks and an Instagram reel are held back until the author supplies titles. Shelf colours widened: a shared palette around the site's green, clay, charcoal and mustard, per-type colour lists, accent colours for essay bands, binder clips, video labels and scroll ribbons, and no two neighbours share a colour.
- 2026-12-02: /writing right column now shows Extras (puzzles) above the Bookshelf; phones stack writing, extras, Bookshelf. A fine rule with extra space separates Extras from the Bookshelf (the author tried a tinted panel and a heavy charcoal rule, and preferred the normal line).
- 2026-12-02: Homepage shelf hover/focus now tips an item's top towards the viewer (3D rotateX with the viewpoint above the shelf, slight shadow) instead of lifting it; the hovered item draws in front of the bookend. Reduced motion keeps items still. Tipped items show a true-3D top face (`.shelf-item-top`, folded back with rotateX(-90deg) under preserve-3d): page edges between the covers for books, paperbacks, magazines, binders and paper stacks; a plastic top for video and cassette cases; the rolled spiral for scrolls. Hidden at rest.
- 2026-12-02: Scrolls are true cylinders: 12 strips in a ring (`scrollStrips` in `home-bookshelf.tsx`) shaded by angle, with the ribbon band wrapping round and the spiral end visible at rest as a thin ellipse. Paper stacks: the binder clip now wraps over the top face as a band, and its front jaw and wire handle sit forward so the tipped sheets never hide them.
- 2026-12-02: Removed the Bookshelf field filters on /writing; the list stays grouped under field headings and the component is now server-rendered.
- 2026-12-02: Gave every shelf object the scroll's 3D feel: tops now show at rest as thin slabs seen from just above (fixed 90px eye height above each item), hardbacks have a curved spine edge on top, and all fronts are lit from the front left like the scroll. Later removed the edge lines and hover drop shadow at the author's request; the shading on fronts and tops stays (author tried removing it and kept it).
- 2026-12-02: The leaning shelf item now shows its back cover, so it reads as a solid object rather than a rotated cut-out (author request). Besides the 8deg lean it turns 18deg on its vertical axis about the same bottom-right corner (bookend contact unchanged), and `.shelf-item-side`, a plane hinged on the spine's left edge and folded back like `.shelf-item-top`, appears in the wedge the lean opens; the left neighbour stands in front of its lower part. Per-type faces: cloth board with hinge groove (hardback), card with publisher-colour head rule (paperback), last printed page with clip (paper stack), glossy cover with photo block (magazine), plastic (video, clear cassette case), board with ring rivets (binder); scrolls are cylinders and get none. Hover tips the leaning item about the screen axis (rotateX before the lean), which keeps it under the pointer; reduced motion keeps the lean only. Upright items are unchanged. Checked every type in the leaning slot at rest and on hover (temporary forcing, reverted), 1440px and 390px.
- 2026-12-01: Added the Bookshelf at the author's request. Typed data in `src/content/bookshelf.ts` (shipped with zero entries; a how-to-add comment heads the file), `BookshelfEntry`/`bookshelfTypes` in `types.ts`, validator checks for required fields, https URLs, types, ISO dates, duplicate URLs and newest-first order. `/writing` now places writing left and Bookshelf right with Extras below both (phones: writing, Bookshelf, extras); type filters follow the Projects pattern and appear only with two or more types. The homepage replaces the puzzle previews with a compact preview of the four newest entries beside the pinned essay. Verified empty and temporary populated states at 1440 and 390 px (no overflow, no console errors, filtering, anchor), then removed the temporary entries.

- 2026-11-24: Matched homepage Writing previews to the project-card action and hover treatment: added “View article →” beneath each opening excerpt, reused the shared underline/arrow animation and title colour feedback, and removed the separate lift/background tint. Full-area links and reduced-motion support remain.

- 2026-11-24: Removed puzzle previews from the landing page at the author's request. The homepage Writing selection excludes entries tagged Puzzles and uses one full-width preview when only the pinned reflection is present. Both puzzle posts remain in the Writing archive and at their existing URLs.

- 2026-11-24: Published the complete Writing update through GitHub → Vercel, commit `eda9433`. “State of Affairs” is live at `https://snatzehua.com/writing/state-of-affairs` and pinned on the landing page. Verified Room selection, full-area previews, hover/focus and reduced-motion behaviour, two-line article openings, DTU photo/thumbnail and centered 85%-width figures on desktop and mobile. All 35 production route/status checks passed. Evidence: `output/deployment-2026-11-24/`.

- 2026-11-24: Made Writing article images 85% of the reading-column width and centered by default. Added an inline CSS comment and repository guidance so future figures inherit this sizing while narrower puzzle images keep their existing limit.

- 2026-12-01: Section page titles (Projects, Writing, Background, Lifestyle) now use the site green `--accent` #244F3E; subheadings and article titles stay charcoal.
- 2026-12-01: Removed Systematic Portfolio Research at the author's request: content file, index, Research collection, cover recipe, art direction, snapshot data and capture code, cover docs; `/projects/systematic-portfolio` permanently redirects to `/projects`. Historical audit/inventory notes are left as records.
- 2026-12-01: Column hero extended to every project write-up at the author's request (the 8:3 full-width hero is retired; `heroInColumn` removed). Sampled first on Room: the cover cropped to 1.6:1 at the top of the reading column, beside Quick navigation (`ArticlePage heroInColumn`, enabled only for `room` in `src/app/projects/[slug]/page.tsx`). Article text now supports site-relative links (`[here](/projects/careersphere)`, same tab); Room's CareerSphere link uses it.
- 2026-12-01: Unified project cards: one `ProjectCard` with optional details (period, WIP tag, role) hidden on the homepage, one 1.6:1 cover box and one `sizes` rule everywhere. The seven covers that broke under the centre crop (Amazon, HMM, GDELT, CareerSphere, Travlah!, Hack4Good, robot) were reflowed by one subagent each to keep essential content inside x 360–1240 while keeping their original design; Room's wordmark moved inside the crop. Generator gained a `COVER_OUTPUT` override for draft renders (`scripts/cover-draft-*.mjs` is gitignored). Verified at 1440 and 390 px: all cards 1.6:1, no overflow, no console errors.
- 2026-12-01: Shortened the homepage interest rotation from 2.5 s to 1.5 s (word slide 0.32 s and card highlight fade 0.4 s unchanged).
- 2026-12-01: Drafted full write-ups in the author's voice for the eleven WIP projects (Amazon, robot, BAF, Bitcoin, Hack4Good, HMM, JurAI, OpenClaw, StashPA, Systematic Portfolio, Travlah!), one fresh subagent per project; each keeps its cover, figures and anchors and leaves `[missing …]` markers for author input. They stay behind the WIP placeholder until published through `project-writeups.ts`. Corrections found: Amazon's sentiment gain uses the held-out review's own text; Hack4Good participant purchase/bid flows were stubs; JurAI's retrieval stores were reversed in the old draft, README and cover alt (alt corrected); Travlah's Supabase sync is only on a branch and itinerary edits refetch rather than listen live (diagram corrected); StashPA's deployed worker has no Whisper.
- 2026-12-01: Sharpened card covers: featured homepage cards (1.6:1) crop 8:3 covers to about 1.67× card width, so they now request matching image widths; covers use quality 90 instead of Next's default 75; removed stale `#project-room` letterbox rules left from the old logo cover.
- 2026-12-01: Fixed `/edit`: a header comment added to `travlah.ts` during the merge did not match the editor's strict source format, so the editor API returned 500 for every project. Removed the comment; the merge is recorded in `next.config.ts`.
- 2026-12-01: Aligned container widths across section pages: removed the 900px Background and 1050px/900px Lifestyle caps so all four index pages share the 1120px column.
- 2026-12-01: Added traits from the author's own passages (lived-experience openings, self-mocking humour, casual idioms, caveats inside the story, first person throughout) to `.agents/skills/kieran-voice/SKILL.md`. Revised the State of the Strait, Room and Please Help Me write-ups in that voice (Please Help Me keeps its two author gap markers); every number, link, figure and qualification is retained.
- 2026-12-01: Replaced the Room logo cover with illustrative glass rooms (small lowercase “room.” wordmark bottom left, an author-requested title exception) and the Please Help Me perspective screen with illustrative deadline streams; alt text synced. Homepage cards now use the same covers as `/projects` (the homepage-only Please Help Me screenshot and CareerSphere diagram overrides were removed; Satellite crop forecasting keeps its Sentinel-2 image on both).
- 2026-11-30: Reinstated the first-generation Hack4Good cover at the author’s request, refined with Futura type and two fanned, shadowed vouchers; replaces the cart-icon wallpaper.
- 2026-11-30: Removed the Local Calendar & Task Assistant project at the author’s request (essentially a duplicate of Please Help Me): content entry, cover recipe, cover, snapshot `calendarTools` and its capture step. `/projects/local-calendar-assistant` permanently redirects to `/projects/please-help-me`. 17 projects and covers.
- 2026-11-30: Replaced the OpenClaw linked-note cover with an illustrative obsidian-glass network (author asked to innovate past the evidence); removed the unused `openclaw-note.txt` input.
- 2026-11-30: Replaced the Bank Account Fraud dot census with a deep-green drift ridgeline of `velocity_4w` by month; snapshot `bafSample` replaced by `bafVelocity`.
- 2026-11-30: Moved the Bitcoin cover from deep green to a blue-slate ground (`#2C3440`) chosen by the author.
- 2026-11-30: Replaced the Amazon pull-quote cover with AMZN lettered from a grid of real review star ratings inked by model sentiment; snapshot `amazonReviews` (review text) replaced by `amazonStars` (rating and score only).
- 2026-11-30: Redid the HMM cover as “HMM” spelled in deep-green cells of the transition-table mosaic; every cell keeps its probability shade.
- 2026-11-30: Replaced the maze-robot halftone cover with a photo and calibration-table diptych: the unfiltered original photo beside the six colour-calibration runs from the team’s Google Sheet (snapshot `robotCalibration`), green channel highlighted.
- 2026-11-30: Merged Travla into Travlah! at the author's request: one `/projects/travlah` record (period 2024–2025) with the Orbital sections followed by the Vue sections, both repositories, the Travlah! dot-matrix cover, and a permanent `/projects/travla` redirect that keeps section anchors. Switched the Bitcoin cover to the deep-green variant. 18 projects and covers.
- 2026-11-30: Redesigned fifteen project covers with the author, using each project's own material, no titles and varied techniques. CareerSphere and Satellite crop forecasting kept their covers. The author approved Bitcoin (full-bleed graph), GDELT ("TONE" lettered from the tone barcode, kept for now), State of the Strait (optical/radar split) and JurAI (highlighted SB-976 page); HMM's full-matrix mosaic was "okay, keep in view". The other eleven were designed from the same language and await author review. Added `capture-cover-sources.mjs` and new snapshot/banner-source inputs, synced `coverAlt` values, and removed the GDELT and Room sentences that described their old covers. Design language, catalogue and rejected explorations: `docs/project-cover-designs.md`.
- 2026-11-24: Implemented the requested landing follow-up: Room replaces CareerSphere with its uncropped illustrative banner, every writing preview is a full-area accessible link, and writing cards/project arrows have hover/focus motion with reduced-motion support. Added the author’s DTU photo to “State of Affairs” and its archive thumbnail. Writing previews now use the article opening, capped at two lines on homepage and archive. Fixed the page transition’s hydration mismatch when reduced motion is enabled.

- 2026-11-24: Added the author-approved “State of Affairs” article with corrected source wording, its revised ending and repaired Markdown links. Added persistent homepage pin metadata and continuous-essay rendering. Reordered the menu and homepage to Projects, Writing, Background, Lifestyle, and reused the landing satellite photo in the crop project card. Published as `779248a`; Vercel succeeded and 35 live route/status checks passed.

- 2026-11-23: Made the homepage Writing section compact at the author's request: smaller headings, at most two summary lines per post, and no article-opening paragraphs or repeated Read post links. Article titles and All writing remain clickable; full posts are unchanged.

- 2026-11-23: Put the expanded Writing section on the normal local landing page after Projects, using real published entries and their original dates, summaries and opening text. Removed the duplicate compact list. Sample article ideas remain in the development preview; the Writing archive and URLs are preserved.

- 2026-11-23: Adopted Writing as the section name throughout navigation, the homepage, page titles, article Back links and the local concept. Preserved all existing `/writing` URLs and puzzle content. Updated current repository guidance; historical audit records retain the label used at the time.

- 2026-11-23: Prototyped a development-only Writing section, index and sample reading view at `?preview=writing`, using clearly marked editorial ideas alongside the two existing puzzle posts. The ordinary homepage, Extras navigation and published site remain unchanged. Recorded the integration options and proposed content approach in `docs/writing-section-prototype.md`.

- 2026-11-23: Published the reviewed portfolio through the existing GitHub → Vercel production connection, commit `5e3494a`. All 26 content routes respond successfully on `https://snatzehua.com`; the five full writeups have matching article bodies and the renamed scheduler/crop covers match their source hashes. Removed résumé URLs and development-only editor routes return 404. The five existing author notes remain visible as reviewed. Verification: `output/deployment-2026-11-23/`.

- 2026-11-23: Refined the crop project's display name to “Satellite crop forecasting”, retaining the weather context, source route and research content.

- 2026-11-23: Shortened the crop project's display title to “Crop forecasting”; weather and satellite context remain in the summary. Its route and research content are unchanged.

- 2026-11-23: Renamed Crop Yield Research to the author's chosen “Weather, satellites and crop forecasting”, including its cover. Retained `/projects/crop-yield-research` and the research account unchanged.

- 2026-11-23: Renamed Calendar & Task Scheduler to Please Help Me, including its deterministic cover title. Kept `/projects/please-help-me`, the project scope and article content unchanged.

- 2026-11-23: The author confirmed that Teaching & Contract Work has concluded. Updated its range to 2024–2026 and removed its current-role flag.

- 2026-11-23: Audited application readiness, refreshed Background against the current master résumé, added the Fintech research role, corrected stale education wording, removed three inaccessible source buttons and removed the old résumé endpoint/PDF at the author's request. Extended Background validation and checked the local production routes and responsive pages. The live site remains older; publication and the five author notes are still open. See `docs/application-readiness-audit-2026-11-23.md`.

- 2026-11-19: Completed the fixed Strait repair study and rewrote the four priority accounts in the requested short-heading, connected-explanation style. The revised history model reaches 3.896% MAPE; selected petroleum counts reach 3.736% against a 3.931% matched control, with the unfavourable additional October check retained. Crop research now includes its broader production-index work and archived phase; scheduler and CareerSphere distinguish implementation, evidence and ownership. Sources: `docs/writeup-source-audit-2026-11-19.md`; delivery checks: `output/writeup-revision-2026-11-19/validation.json`.

- 2026-11-19: Ran State of the Strait exploratory monthly-change, rolling-window and lead/lag checks; added three original diagnostic figures to the article. Same-month change correlation −0.086; 12-month rolling correlations change sign; one-month ship lead +0.149, without demonstrated forecast improvement. Full scope/results are in the research checkout’s `bunker/exploratory-count-checks.md`.

- 2026-11-19: Formalised the project writeup structure in `docs/project-case-study-template.md`, with source review, author rationale, study context, figures, pivots, validation and outcome boundaries. Linked it from the repository guide. Added the satellite-only follow-up to State of the Strait: 6.685% bunker-sales MAPE on the same 82 months, compared with 4.677% for history alone. Research specification and reproducible results remain in the sibling project’s `bunker/satellite-only-followup.md`.

- 2026-11-15 — Replace bare gap markers with descriptive labels such as `[missing motive]`, `[missing problem context]` and `[missing decision rationale]` in the voice skill. Convert the three calendar-page notes while preserving their specific author-input prompts.

- 2026-11-16 — Refresh Calendar & Task Scheduler from its current repo: canonical title/summary, six candidate strategies and ranked previews, implemented preference evidence and explicit remaining evaluation limits. Add a real calendar capture from an isolated sample-week database to the homepage, article and deterministic cover; align three image-card widths. Preserve source route and author-input markers.

- 2026-11-16 — Speed up the interest rotation to 2.5 seconds and remove its click control, pointer and hover underline. Keep highlights synchronized; pause on card interaction rather than hovering the heading. Reduced motion remains static.

- 2026-11-16 — Undo the green navigation trial at the author’s request; restore the open off-white header, dark/green links, fine divider and existing centre-out green underlines.

- 2026-11-16 — Trial a full-width deep-green navigation strip with warm-white links, underlines and focus outlines. Preserve content alignment and centre-out underline motion; use the same treatment for the expanded phone menu. Keep the trial visible for the author to assess.

- 2026-11-16 — Tighten the name/subtitle gap and increase subtitle tracking to .23em, retaining centred alignment.

- 2026-11-16 — Add the author-supplied “FINAL YEAR BUSINESS ANALYTICS STUDENT” under the name, in small uppercase sans-serif with wider letter spacing, centred beneath the name’s own width. Keep the live development server for save-to-preview updates.

- 2026-11-16 — Remove the draft intro subtext and its styling after the author rejected both the wording and the small muted treatment. Replacement copy and treatment remain undecided.

- 2026-11-16 — Add a restrained introduction line beneath the handwritten name: “Projects, experiments, and things I’m still figuring out.” Use small, regular, muted text, preserving the separate rotating project heading.

- 2026-11-16 — Match the rotating project heading to the shared homepage header typography: Inter, 650 weight, tight heading tracking and a shared line height; retain clay rotating text, synchronized highlights and responsive single-line sizing.

- 2026-11-16 — Move “Looking into” from the intro to replace Selected projects. Synchronise its three rotating interests with a restrained clay outline/tint on the corresponding project. Add manual advance, pause automatic changes during hover/focus and hidden/offscreen states, and honour reduced motion. Promote the handwritten name to the page h1; preserve the polaroid and landscape. Correct the scheduler card to `/projects/please-help-me`, the actual scheduler, rather than the older terminal assistant.

- 2026-11-15 — Increase intro background opacity again to 38% on desktop and 34% on phones, retaining the soft edge fade.

- 2026-11-15 — Increase the intro landscape opacity to 28% on desktop and 24% on phones at the author’s request, retaining the directional fade.

- 2026-11-15 — Replace State of the Strait with Crop Yield Research in the homepage selection, using the project’s actual cached Haut-Rhin Sentinel-2 RGB observation (13 July 2023). Export the full array losslessly, retain clouds, show a lower-biased proportional card crop, and add the full image with source credit to the write-up. State of the Strait remains in the project index.

- 2026-11-15 — Apply the approved landing copy: “Looking into” with alternative data / AI assistants / algorithm design in clay brown, keeping the fixed prefix charcoal. Reframe the calendar homepage card as Calendar & Task Scheduler, explicitly describing the scheduling exploration; retain its existing route and factual detail page without claiming an implemented optimiser.

- 2026-11-15 — Tighten the name-to-interest spacing to 8px, reduce the handwritten line box and slightly enlarge the name again; retain responsive sizing.

- 2026-11-15 — Remove the course/university line from the landing intro and enlarge the handwritten name to fill the freed space, with responsive sizing on phones.

- 2026-11-15 — Enlarge the green handwritten homepage name, reduce intro landscape opacity to 18% (14% on phones), and animate header-link underlines outward from the centre on hover/focus with persistent active-route indication. Reduced-motion rules disable the transition.

- 2026-11-15 — Apply the shared cleanup to Extras: remove index eyebrow, description and count row; simplify index cards, remove duplicate detail date/category and contents navigation, and group detail topic tags beneath the intro. Preserve puzzle subtitles, content, figures and section anchors.

- 2026-11-15 — Add Crop Yield Research as the nineteenth project, with a source-backed write-up, saved region/checkpoint figures and deterministic map banner. Keep the mixed July weather gains, missing validated satellite contribution and unfinished evaluation explicit; no experiments rerun or private repo link exposed.

- 2026-11-15 — Follow the author’s new intro direction: render the name in deep-green Reenie Beanie, give the course/university line smaller muted supporting type, and replace the repeated top-left name with Home. Retain the one-line interest rotation and polaroid.

- 2026-11-15 — Put the homepage “Interested in” prefix and rotating phrase on one line, with typography sized to the available text column; replace “exploring places” with “authentic travel.” Await clarification of the trailing incomplete request.

- 2026-11-15 — Simplify the Lifestyle header by removing its numbered eyebrow and the “3 interests” / “Travel · Photography · Blacksmithing” caption row; tighten title spacing and retain all lifestyle sections and polaroids.

- 2026-11-15 — Rename the combined NUS work entry to Contract Jobs at NUS and replace its bullets with the author-supplied CS1010, CP3880, PI3881 and Hostel Financial Claims roles; retain 2024–Present.

- 2026-11-15 — Refine Synapxe treatment per author correction: use circular clipping and a white background, preserving the white inside the logo circle while removing the square corners. This supersedes the multiply treatment below.

- 2026-11-15 — Blend the Synapxe logo’s white background into the timeline surface with a scoped multiply treatment, retaining the original logo asset.

- 2026-11-15 — Move dates into a compact single line below the organisation in each timeline header; remove the separate date column. Increase logos to 72px (64px on phones), centred alongside the taller header; preserve single-year dates, sorting, current-entry highlighting and bullets aligned under logos.

- 2026-11-15 — Collapse identical start/end years to one year in both timelines. Date-placement alternatives remain under review after the user rejected the stacked range.

- 2026-11-15 — Stack timeline dates as start / dash / end in a narrow left column, remove the dot before Present and align all date text consistently. Add the author-supplied A-level result (83.75/90.00) as the first Raffles bullet.

- 2026-11-15 — Apply author-confirmed RSAF (2022–2022), Glass (2025–2025) and Raffles (2015–2020) ranges. Consolidate all three NUS work entries into one 2024–Present entry, preserving each role and its work in a separate bullet. Current NUS work sorts below GovTech by start year; the homepage continues to feature the newest current role. All timeline entries now have confirmed ranges.

- 2026-11-15 — Add start/end-year fields and sort Background entries by end year, then start year, descending with Present first. Mark résumé-confirmed NUS education (2023–Present) and GovTech (2026–Present) with a green side rule and tint; populate Synapxe and DTU ranges. Other date ranges and the scope of current NUS work roles await author clarification; retain existing single years meanwhile.

- 2026-11-15 — Remove the Background description and role/education counts, including the header caption. Align timeline bullet lists with the logo column instead of indenting them under the title; preserve all work and education entries.

- 2026-11-15 — Expand travel to “exploring places,” tighten the portrait/text gap, extend the intro background to the viewport’s right edge and raise its opacity towards that edge.

- 2026-11-15 — Refine the intro: remove its pause control, keep three unique rotating interests, shorten the bio to avoid repeating the headline, and trial the existing Japan landscape as a faint, edge-faded background confined to the intro. Keep the polaroid left and reduced-motion fallback.

- 2026-11-15 — Place the homepage portrait polaroid to the left of the entire introduction. Replace the static slogan with “Interested in” and vertically rotating problem solving / travel / how things work; include pause/resume, a stable accessible heading and a static reduced-motion presentation.

- 2026-11-15 — Simplify project presentation: remove visible status badges, “Where it stands” and “On this page”; remove the redundant project publication line. Group role, period and tools/topics under the summary, distinguish source links, and retain covers, section anchors, factual records and the approved warm design. Writing navigation is unchanged.

- 2026-11-15 — Extend `kieran-voice` with context-sensitive `[...]` author-input markers. For project accounts, use problem → solution → demonstrated competencies to identify material gaps in motive, rationale and decision making. Add the author-supplied time-blocking motive to both calendar pages; leave three targeted notes for still-missing preferences and design-choice reasoning. Retain the distinction between the intended calendar and implemented behaviour.

- 2026-11-15 — Apply the user-requested `kieran-voice` skill across all eighteen project summaries, current-result lines and write-ups. Replace report-like narration with conversational explanations, preserve established contributions and result qualifications, and retain metadata, URLs, anchors, media and the approved design. Treat this as a draft voice pass for the author to review.

- 2026-11-15 — Import the active full-résumé project selection: create Room, StashPA, Please Help Me, Amazon recommendations, Orbital Travla and the maze robot; revise CareerSphere, Bitcoin, JurAI, GDELT and State of the Strait with supplied contributions and results. Preserve older entries, URL identities and the locked design. Eighteen projects now have generated covers and detail pages. See the résumé source mapping in `docs/local-project-inventory.md`.

- 2026-11-14 — P10: Implement the user-selected warm, clean reference with horizontal navigation, open selected projects, warm off-white/charcoal/deep green styling, and original polaroids in the introduction and Lifestyle. Keep routes, project facts, articles and galleries. Replace the old plywood/pegboard presentation and delayed navigation. Validate with content/type/build checks and desktop/mobile browser review.

| Date | Item | Evidence |
| --- | --- | --- |
| 2026-10-29 | Establish the backlog and a reusable case-study outline | This file and [project-case-study-template.md](docs/project-case-study-template.md); documentation only. |
| 2026-10-29 | Save the starting state on a branch | `codex/portfolio-case-studies`, baseline commit `a47c901`. |
| 2026-10-29 | P02: Add shareable project and writing detail pages | `/projects/<slug>` and `/writing/<slug>`, Back links, contents links, direct loading, and missing-entry pages. |
| 2026-10-29 | P03: Separate content from UI | One typed file per project/article under `src/content/`; shared layouts and explicit indexes. |
| 2026-10-29 | P05: Make the reading layout responsive | Single-column timeline; 390px mobile, tablet, and desktop browser checks. |
| 2026-10-29 | P06: Reduce writing image weight and remove clipping | 26.14 MiB of original writing images have 1.51 MiB of WebP derivatives; original images retained. Full articles live on dedicated pages, with lazy images and natural height. |
| 2026-10-29 | P07: Share article presentation | Project and Writing pages share headings, figures, captions, math, contents links, and footer navigation. |
| 2026-10-29 | P08: Refresh repository guidance | README, CLAUDE.md, npm scripts, and one npm lockfile convention; add `check:content`. |
| 2026-10-29 | Make Lifestyle media browsable | Inline travel video; image viewer with next/previous, keyboard controls, and focus return. |
| 2026-10-29 | Reintroduce original background photography and portrait | Mountain photo behind the layout and in the Projects welcome banner; original polaroid above the menu; forest photo in the Lifestyle header. Original assets are unchanged. |
| 2026-10-29 | Refine hierarchy and readability | One continuous mountain backdrop, a compact welcome area and Projects heading, larger and darker text, matching project diagrams, and visible current-result takeaways. Detailed chart retained in the GDELT case study. |
| 2026-10-29 | Center and resize the sidebar polaroid | 120px desktop portrait centered within the 244px sidebar; 84px on short desktop screens and 56px in the mobile header. Browser checks confirm alignment and that navigation fits. |
| 2026-10-30 | Apply six navigation and surface refinements | Decorative portrait with a default cursor; original white pegboard on sidebar/main panel; overscroll disabled; borderless introduction; one continuous home page; expandable menu groups with anchor links and active-section tracking. Legacy section URLs redirect to anchors; detail pages remain available. |
| 2026-10-30 | Add a compact home overview and dedicated section pages | Four home previews; `/projects`, `/experience`, `/writing`, `/lifestyle`; automatic menu expansion, subsection anchors, Home links, and article returns to section indexes. |
| 2026-10-30 | Try plywood navigation and a thicker pegboard container | CC0 Poly Haven plywood texture with a pale CSS wash; original hole pattern retained; painted board edge and cast shadow supply depth. |
| 2026-10-30 | Refine Overview, navigation, and greeting | Lifestyle precedes Extras (working name for Writing); Home is labelled Overview; greeting replaces the sidebar name on translucent black; main banner and profile bio removed; pegboard restored to a flat surface. |
| 2026-10-30 | Restore the greeting, unify previews, and animate navigation | Banner above Overview; sidebar name/bio restored; equal-height cards with white-washed full-size images behind preview text; Background shows the author-confirmed current Govtech role. Persistent layout animates banner closure before route changes, page entrance, and sidebar disclosures; fragment links settle after animations. |
| 2026-10-30 | Simplify selection and improve photo/text presentation | Remove expansion buttons and derive submenu visibility from the selected section. Strengthen preview text contrast with a white gradient and darker text. Place both blacksmithing polaroids to the right of Lifestyle overview copy and the full blacksmithing write-up. |
| 2026-10-30 | Unify overview dividers and restore the Lifestyle composition | All four previews share a middle divider. Restore Lifestyle forest image and copy, with the polaroids at the far right of that preview. Reduce image whitening while retaining the strong white fade from the text and the top/bottom fades. |
| 2026-10-30 | Make Overview the navigation parent | Nest all four section links beneath Overview, with indentation and a branch line; preserve selection-driven subsection expansion and responsive columns. |
| 2026-10-30 | Trial a paper header on Projects and soften the overview fade | Group the Overview link, title, description, and count on one opaque paper surface aligned with the project cards. Other section headers remain under review. Reduce text-side image whitening slightly while keeping the directional fade. |
| 2026-10-30 | Extend the banner, share all section headers, and add Background imagery | Greeting reaches from the sidebar to the right browser edge with no top gap; all four section pages share the paper header. Add an optimized Unsplash study-room image by Clay Banks to Background’s overview preview, with source/license recorded. |
| 2026-10-30 | Remove the stock photo, share entry headers, import local projects, and tidy Background | All project/Extras detail headers use the shared paper surface; 12 project entries with local-source inventory; GDELT conclusion corrected from its current README; year-grouped work/education lists replace connector lines. |
| 2026-11-02 | Clean project content and media without changing layout | Edit all 12 entries for direct explanations and specific limits; replace mismatched Travlah and POS covers; use a CareerSphere identity cover and retain its detailed diagram in the article; add sourced BAF and satellite figures. Original assets preserved. |
| 2026-11-02 | Restrict project labels to lifecycle status | Shared allowed values: Developing, Completed, Paused, Archived. Replace project-type labels; enforce the vocabulary in TypeScript and content validation. |
| 2026-11-02 | Rename Developing and apply status colours | In progress replaces Developing. Shared badges use dusty blue, forest green, muted amber, and warm grey for In progress, Completed, Paused, and Archived across cards, detail headers, and the overview. |
| 2026-11-03 | Move handwritten annotations beside relevant content | Remove the Projects closing slogan. Add three small notes with drawn arrows: above project cards, beside the Japan video, and beneath the blacksmithing polaroids. Reuse the existing handwriting font; notes remain in document flow and preserve media controls. |
| 2026-11-03 | Remove the doodle annotation trial | Remove all three notes, arrows, and their shared component/styles at the author’s request. The earlier Projects closing slogan remains removed. |
| 2026-11-03 | Fill project banners, simplify cards/navigation, and soften polaroids | All 12 projects have deterministic full-width banners from source imagery, data, logos, or documented concepts, with regeneration/provenance files. Hide technology tags on project cards; retain them in write-ups. Reduce portrait/gallery rotation. Remove nested sidebar entries while preserving all write-up routes and anchors, as clarified by the author. |
| 2026-11-03 | Vary banner typography by context | State of the Strait uses a small corner sensor stamp. Technical plots use monospaced labels; research/legal plates use serif headings; utility banners use humanist lettering; original wordmarks remain intact. Regenerate the reviewed assets with unchanged source data and record each treatment in the manifest. Version banner URLs by content hash to prevent stale artwork. |

| 2026-11-03 | Align banner compositions and clarify GDELT heading | Reposition CareerSphere’s original globe/wordmark on a shared centreline. Centre the JurAI, Calendar, HMM, GDELT, and Connected notes text blocks in their left halves. Rename the GDELT banner to “GDELT Sentiment Analysis for Trades”; preserve data, charts, original branding, and page layout. |

## Implemented structure

Banner workflow update, 2026-11-03: restore the Bitcoin graph's native proportions with uniform scaling and a compact side title/legend. Add a reusable layout helper, enforce exact artboard size at export, validate output/source/recipe hashes through `check:content`, and generate an ignored card-size review sheet with `preview:covers`. The [banner guide](docs/project-banner-guide.md) formalises the brief, source selection, contextual styling, integration, and visual review for future projects.

The homepage shows the polaroid introduction, three selected projects, a forest Lifestyle banner with blacksmithing polaroids, and compact Background and Extras sections. Horizontal navigation opens each full section page. Existing fragment anchors remain usable. Each project and article has a detail page with a route back to its section page. Projects contains 12 entries, including ten imported from local repository evidence. Deeper first-hand accounts and individual contribution confirmation remain in P01/P04.

Current content structure:

```text
src/
  content/projects/             # One long-form file per project
  components/article/          # Shared project and article layout
  app/projects/[slug]/page.tsx # Shareable detail route
```

Keep stable project metadata together: slug, title, summary, dates, status, role, tags, image, and optional repository/demo links. Do not duplicate the full story in the project card.

The first implementation uses typed content records and a shared block renderer to preserve the existing text/image/KaTeX pipeline without adding dependencies. MDX remains an option if future content needs justify it.

## Decisions

- 2026-11-14 — The user approved the implemented design running at `http://localhost:3100/` as the baseline. Future work should make incremental updates from this implementation; preserve its warm off-white/charcoal/deep-green palette, horizontal navigation, open project layouts and original polaroids unless the user explicitly requests a change. The rejected mockup variations are not the baseline. Checkpoint screenshots are `output/playwright/redesign-home-desktop.png` and `output/playwright/redesign-home-mobile.png`.

Current design decision (2026-11-14): the user selected the original “Quiet contemporary” concept image, clarified that this was the intended vibe, and authorized implementation while explicitly retaining polaroids. That concrete image supersedes the later rejected Personal studio explorations. Use warm off-white, charcoal, deep green, horizontal navigation, open project layouts and personal photography. Keep the portrait and blacksmithing polaroids; preserve existing content and source evidence.

- 2026-10-29 — Retain four main content areas and separate project/article routes. Later refined at the user's request into one continuous home page with expandable anchor navigation and the original white pegboard surfaces. — P02, P05, P10.
- 2026-10-29 — Use typed local content files and shared article blocks. — The existing content already uses text/image/math blocks; this supports immediate migration without an additional authoring toolchain. — P03, P07.
- 2026-10-29 — Preserve original media and add optimized copies. — Avoid losing source material while reducing image loading. — P06.
- 2026-10-29 — Use this backlog as the work log. — Keep intent and follow-up work beside the code; completed implementation is recorded in Git. — P01, P08.

- 2026-10-30 — Replace the full-content home scroll with previews and full section routes. — Keep the overview short while allowing every section to grow; all subsections remain visible on the section page. Add pale plywood navigation and give the pegboard depth through its sides and edges, following the user's clarification.

- 2026-10-30 — Use Extras as a provisional display label for broader work and practice; retain existing writing URLs until the name settles. Move Lifestyle ahead of it, relocate the greeting to the menu, label Home as Overview, and remove the pegboard depth at the user's request.

- 2026-10-30 — Restore the greeting above the overview, shorten Experience & Education to Background, and show only the current Govtech internship there (confirmed by the author). Use equal-height previews with image backdrops and add coordinated page, banner, and menu transitions. The pegboard remains flat.

Future entry format: `YYYY-MM-DD — Decision — Why — Affected backlog IDs`.

## Suggested next content session

1. Choose the project with the clearest evidence and decisions you can explain.
2. Draft its story with the template before changing the interface.
3. Add evidence and only extend the shared content blocks if the story needs it.
4. Run the content check and build, then review the reading experience and direct link.

## 19 November 2026 — Framework rewrite and project-date consistency

- Completed four separately delegated, source-audited writeups: CareerSphere, Calendar & Task Scheduler, Crop Yield Research and GDELT. Preserve their stable anchors and original figures; author-context gaps remain explicit where unresolved.
- Standardized all nineteen public project periods to years or year ranges. Added content and local-editor validation to prevent months, days, Present and reversed ranges. Internal publication dates still support sorting.
- Kept State of the Strait’s article body unchanged. The other fourteen public project pages show a writeup-WIP placeholder; their full drafts remain in source and the local editor.
- Validation and source notes: `docs/project-framework-rewrite-2026-11-19.md` and `output/project-framework-revision-2026-11-19/validation.json`. These checks establish delivery/source consistency, not author approval of every voice choice or new product/research performance.
