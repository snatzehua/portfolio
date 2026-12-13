# Portfolio backlog

Updated: 2026-12-13

Open work, lasting decisions and completed changes.

## How to use

- Add rough ideas to Inbox.
- Move ideas to Planned when the outcome is clear; priorities are recommendations.
- Record Done as one line with a date.

## Inbox

- Add Codeforces competitions and practice to Writing when the author supplies entries, dates, links and results.
- Bookshelf: the author to write `spine` titles for the long titles with no colon (now cut with an ellipsis: the e-commerce agents paper, "Working with academic communities…", the Revolut article, the Singapore divorces post) and to mark homepage highlights.

## Planned

| ID | Priority | Item | Origin | Done when |
| --- | --- | --- | --- | --- |
| P01 | Next | Deepen project case studies | Author request | Add first-hand alternatives, experiments, failures and ownership; obtain missing author context. |
| P04 | Next | Finish project factual audit | Imported content | Confirm contributions, dates, status and repository/demo visibility against `docs/local-project-inventory.md`. |
| P09 | Later | Improve media and education details | Implementation follow-up | Replace generic photo alt text; confirm GPA, year of study and changed education/experience facts. |
| P10 | Next | Resolve public author-input notes | Application audit, 2026-11-23 | Supply the five personal-context answers or explicitly choose their public treatment. |

## In progress

- Best Idea: consider a shorter ambient Camino loop; author to check the retained ADIDAS/Japanese handle lettering.
- Norway: await chapter copy.
- Shelved Lifestyle chapters: European Favourites (sports bar), Japan, the forge and camera roll came off `/lifestyle` on 2026-12-09; components kept. Open: Paris flares football-night context; Budapest film's memorial card/dog footage from 112s; old photo-wall disposition; Japan platform kicker; Japan/forge copy; former ema scale; `IMG_3726` alt text; possible Japan photos `grid/photo10`-`16`; duplicate Paris-at-night photo in gallery/camera roll. Shibuya still needs browser review of title/frame/screen placement, media opening, reduced motion and console at desktop/phone sizes, including 375x667.
- Bookshelf: await titles for two TikToks and one Instagram reel.
- Project covers: finish outstanding author review from the November redesign; GDELT was kept provisionally and HMM marked "keep in view".
- Project writing: author review and missing rationale remain in retained drafts, including Please Help Me's two gap markers; resolve public notes through P10.
- Introduction: replacement copy/treatment for the rejected subtext remains undecided; clarify the trailing incomplete request from 2026-11-15.
- Lifestyle: two known issues left as they are because fixing either changes the look: Norway's faded aurora photos can still take keyboard focus while hidden, and the Camino map's perspective is measured against the window rather than the sheet.

## Standing decisions

- Do not restore the rejected handwritten doodles/arrows or Projects closing slogan.
- Keep the navigation off-white; the full-width green strip was rejected.
- Do not restore "Projects, experiments, and things I'm still figuring out" or its small muted treatment.
- Background dates belong on one compact line below the organisation; the stacked start/dash/end range was rejected.
- Keep Synapxe's white circle and clip its square corners; the multiply treatment was superseded.
- Separate Extras and Bookshelf with a fine rule; tinted panels and a heavy charcoal rule were rejected.
- Keep shelf shading, but omit the rejected edge lines and hover drop shadow.
- Do not revive the rejected first-person Camino gravel-trail/boots scene.
- Worst Idea keeps the earlier ticket layout; the compact single-row redesign was rejected, and unknown per-leg times must not inherit the trip-wide 26 h.
- Retain the author-selected cover treatments: Bitcoin blue-slate graph, Hack4Good Futura vouchers, robot photo/calibration diptych and Travlah!'s original black wordmark on off-white.
- Retain the revised cover concepts: Amazon star-rating AMZN, BAF velocity ridgeline, HMM transition-cell lettering and OpenClaw obsidian-glass network.

## Done

- 2026-12-13 — Homepage "physical room": prototyped per section at a temporary `/prototypes/home` (five parallel builds), then the author kept the intro (taped polaroid, mounted Japan print), Projects (framed prints on a gallery rail under picture lights; the "Looking into" phrase turns on a drum and lights its print; hover or keyboard focus turns it to a print) and Writing (the pinned note lifts off the wall; shelf wear, contact shadows and the pointer light, `home-shelf-light.tsx`), and kept Background and Lifestyle as they were; prototype route, background and lifestyle prototypes deleted, `ProjectCard` is now `/projects`-only, `test:links` checks the prints. Also: every page keeps the scrollbar gutter (`scrollbar-gutter: stable`), so the now-short `/writing` no longer sits half a scrollbar to the right where scrollbars take space, and the modal scroll lock pads only width it actually frees; deleted the six unused earlier Lifestyle objects.
- 2026-12-13 — Reading: the Bookshelf is its own section at `/reading` (navigation: Projects, Writing, Reading, Background, Lifestyle), its styles in `reading.css`; `/writing` keeps Essays and Extras, and old `/writing#bookshelf` links forward to `/reading`; the homepage shelf stays beside the pinned essay (author choice) with "All reading →", its touch link and the Reading page's Overview link pointing at each other; field headings are h2 under the page title; `test:links` checks every Reading row. Also added tiny-gpu to the Bookshelf.
- 2026-12-09 — `/edit`: a + in the gap above each block inserts an empty paragraph there with the cursor in it ("+ Add paragraph" at the end does the same instead of adding "[Draft]"); paragraphs left blank are dropped on save as long as their section keeps a block.
- 2026-12-10 — Tab switching: the homepage is static again (the legacy `?section=` redirect moved from `app/page.tsx` to `next.config.ts`), so Overview is prefetched instead of rendered per request; `--media-viewport-width`/`--media-dpr` are set once on `<html>` by the frame instead of on a Lifestyle wrapper, which restyled the whole page on every visit (production: Lifestyle style work 139 → 75ms, wait 170–220 → 115–150ms). Lag in `npm run dev` is the dev server rendering each page on request without prefetch.
- 2026-12-10 — Homepage Lifestyle: the camera-and-chapters redesign undone at the author's request; the forest banner is back without the blacksmithing polaroids (redesign components kept in `archive/components/home-lifestyle-camera/`).
- 2026-12-10 — Worst Idea tickets, more realistic: square-cut card with grain and lit edges, a punched perforation (holes masked out of one sheet), a non-repeating barcode, shadows cast back and right; the holes show what lies beneath in the ticket's shadow (a pocket fold was tried and removed).
- 2026-12-10 — Bus shelter: the roof's corrugation redrawn as one SVG whose ribs converge with the sloping ends (lit crests, shaded flanks, haze towards the back, the wavy cut edge at the front); the side walls' low rail now slopes with their top and bottom rails.
- 2026-12-10 — Homepage Bookshelf, finer rendering (after Stripe Press, not copied): one front-left light rolling round spines and lighting flat ones; faint material grain (book cloth, binder board, paper fibre); a gilt-stamped hardback with hinge joints; binder labels as paper inserts in clear pockets with a grommet finger hole; contact and wall shadows; a plank with a top face and lit arris; long titles fade off the label instead of an ellipsis.
- 2026-12-12 — Bookshelf follow-up: spines' top corners squared so they meet their top faces without a gap (each top now shows the spine's thickness; hardbacks the curved spine and headband); bolder rounding and edge shading, stronger contact and wall shadows, a more defined plank, a finer book cloth.
- 2026-12-12 — Bookshelf: the shelf drawn from the objects' viewpoint (the plank's top face running back to the wall, objects standing on it, shadows across the plank and up the wall, bookend with a foot plate); hardback and binder covers stand proud of their pages; finishes per type (linen, leather and printed hardbacks; gloss, marbled and cloth binders; paperback band placements; uncoated magazines); hovered objects no longer cast shadows over their neighbours; the homepage shelf shows the author's highlights (`highlight: true`, at most 12) once any are marked.
- 2026-12-12 — Bookshelf hover: stronger perspective shift (tip 24° to 30°, and the viewpoint closes from 520px to 400px while tipped), so a tipped top grows clearly; the scroll tips whole again (its sides lifting slightly is correct).
- 2026-12-12 — Amodei's Experience Machine: a section on creation (Nozick's first reason, creator culture as a natural urge the internet and phones made easy), AI backlash as slop and taste with Maciejewska's laundry-and-dishes line, and a closing on Aladdin's first wish; two typos fixed (read time 5 → 7 min).
- 2026-12-13 — Bookshelf A2/D2: objects by field (green hardbacks with arXiv call labels, a leather ledger, ring binders, paperbacks; type as thickness and a foot word) on the homepage and on /writing, where the Bookshelf is a full-width section under Essays and Extras that wraps onto a second shelf, with the list in three columns linked to the shelf by hover and focus (list alone on phones); optional author-written `spine` titles; per-type objects archived in archive/components/bookshelf-by-type/.
- 2026-12-13 — Bookshelf scroller: /writing draws every entry on one full-bleed shelf at 1.4× that scrolls sideways (drag, trackpad, arrows, a scrub rule; a drag never opens a spine; a list row scrolls its spine into view); the leaning last item removed; hover tip 30° → 20°; hovered objects keep their shadows (the tilt moved onto a `.shelf-stand`, so shadows sit beneath every object); the homepage samples a mix across fields until highlights are marked, captioned "Some stuff I've been reading."
- 2026-12-13 — /writing bookcase: one drawn shelf per field, stacked, each its own scroller with bookend and caption; the view follows an eye level at the middle of the screen as the page scrolls (book tops and plank top below it, plank underside above it; transform-only, fixed with reduced motion); the eye is capped 200 track px above each object's own top (bookend included) so tops seen from far above no longer clip at the shelf's frame or rise too high.
- 2026-12-13 — /writing shelf light and wear: a muted light follows the mouse pointer over the shelves (wall and plank shadows swing away from it, a faint sheen crosses the spines; fades back to the front-left light; off on touch and with reduced motion; 60fps while moving); still texture: rubbed spine heads, tails and corners, contact shadows on the plank, a faint plaster wall; no wood grain.
- 2026-12-13 — Editor: unsaved drafts are mirrored to localStorage and offered back (restore, download, discard) on reopening, so a 409 conflict, reload or closed tab no longer loses work; checked in Chrome with a reload and a simulated conflict.
- 2026-12-09 — `portfolio/styles.css` split by area (base, then home, projects, writing index, background, photo dialog, article), imported in that order by `portfolio-frame.tsx`; computed styles unchanged on 11 pages at four widths.
- 2026-12-09 — Writing and project text accept `*italic*` (links and formulas may sit inside) alongside links and `$math$` (`inline-syntax.ts`); `/edit` shows the syntax above the sections and previews drop the asterisks.
- 2026-12-09 — Homepage Lifestyle: the forest banner and blacksmithing polaroids replaced by the Sony camera from the Norway chapter beside the three live chapters; pointing at or focusing a chapter shows its film still on the camera screen, and each row opens its chapter (chapter data now in `chapters.ts`, shared with `/lifestyle`).
- 2026-12-09 — Lifestyle fixes: corner tag shown under reduced motion and built as a disclosure (inert while hidden, Escape, `aria-controls`); chapter numbers from `chapterPosition()`; the scroll loop reads, then writes only changed values (`--enter` dropped); ambient films follow chapter, width, motion and data-saver changes and start without a scroll; the iPhone's shadow no longer re-filters its film; 2px black inset round films in the camera and phone; visible focus ring on Norway's photos; compact Watch badge on the phone camera; chapter links land flush; the film dialog uses the shared dialog and its paused film stays while it fades.
- 2026-12-09 — Consistency pass: tokens on `:root, ::backdrop` (palette, serif, radii, motion) replace literals and the Tailwind colour extension; homepage headings 26px (Projects 30px) and index subheadings 26px; one 11px small-caps label size; breakpoints merged to 600/700/800/900/1050; project cards built by `toProjectCard()` so the cover manifest stays server-side; essay cards end in "Read article →" and puzzle cards lead with the puzzle's name; the Bookshelf's catch-all type reads "Other"; on touch screens the drawn shelf is one link to the full list; the stale `?preview=writing` prototype removed.
- 2026-12-09 — Shared UI building blocks: `.tab` (header and Projects filters, whose underline now glides like the header's), `.button` (outlined, 44px; dark in the viewers), `.taped-note`, `ExternalLink` (↗ only for new tabs and off-site links; prose links get a screen-reader note) and `useModalDialog` (photo viewer, diagrams, films: focus return, Tab loop, backdrop close, page scroll locked on `<html>`); hover and keyboard focus match everywhere; back arrows nudge left; the quick-nav and the Lifestyle chapter menu share the header's colours and timing.

- 2026-12-09 — Writing's metadata style carried site-wide: project cards (period · Write-up in progress) and Bookshelf rows use the shared `.meta-line`, which wraps without stray dots; every detail page opens with the introduction as a lead the same size as the body (darker ink, slightly heavier); project headers and footers align with the reading column beside the quick-nav rail, and pages without the rail use the 760px column; the quick-nav label is sentence case; the current Background year is lighter.
- 2026-12-09 — Writing tidied: one date · read-time style everywhere (sentence case, muted, middle dots); article pages in a single 760px column with date and read time under the title, a rule, the opening paragraph as the lead and topics at the end; a visible "Essays" heading on `/writing` to match Extras and Bookshelf.
- 2026-12-09 — Writing shows an estimated read time (words / 250, rounded up; `writing-read-time.ts`): on each article's topic row, the Writing index cards, the puzzle cards and the homepage preview. Counts the opening paragraph, shown headings, paragraphs and captions; an inline formula is one word; display formulas, alt text and link addresses are excluded.
- 2026-12-09 — `/edit` opens Writing as well as Projects (toolbar switch; title, subtitle, opening paragraph, summary, topics, sections and images; `/api/editor/writing`); writing files converted to the editor's strict JSON form with content unchanged; `test:editor` covers both.
- 2026-12-09 — Lifestyle headings tidied: a smaller ruled "Camera stack" post-it beside the heading (also on phones); chapter labels now read the chapter's name, matching the corner tag and menu (Norway; Spain, on foot; Amsterdam → Milan → Rome); the tag waits until the first chapter fills the screen and shows only the count on phones; Worst Idea's phone seat sits below its text and stays clear of the tickets.
- 2026-12-09 — CI `validate` green again: `test:links` swaps `next-view-transitions` (ESM importing `next/link` without an extension, unloadable in Node since 2026-12-02) for a CommonJS stand-in on `next/link`; site code unchanged.
- 2026-12-09 — Trimmed Lifestyle to Norway, Spain and Worst Idea; retained shelved components, extracted forge/camera roll, updated chapter counts/menu and removed Japan's platform preview.
- 2026-12-09 — Norway's A-frame redrawn as one SVG (`a-frame.tsx`): deeper bolted rafters and both roof slopes boarded along the cabin in true perspective, the ceiling kept as dark as the room (a lighter trial was rejected); the gable window's joinery refined to match (mitres, visible inner faces down to the glass, glass line, per-member grain); ultrawide floor corners shaded.
- 2026-12-09 — Norway's a6400 blended into the room, lightly (author request): a soft darkening over the body, deeper away from the window, the aurora rim redrawn over it, and a softer, barely offset shadow; geometry and film untouched.
- 2026-12-09 — Repo cleanup: compacted CLAUDE.md, this backlog and the docs (Lifestyle decisions in `docs/drawn-object-design.md`; the per-project write-up audits merged into `docs/writeup-source-audit-2026-11-19.md`; the readiness and framework-rewrite checkpoints and the Lifestyle handoff removed). Deleted unused code (ArrowSVG, folder, tech-stacks, travel-clips, old education/experience panels, `src/app/{page,styles}.css`), old media (japan-vlog-portfolio.mp4, plywood texture, section-header polaroids, Synapxe logo variants), the AI-enhanced aurora copies, the Europe/Shibuya preview pages and the stray `my-portfolio/`. Photo originals and the removed Europe-wall photos kept.
- 2026-12-07 — Rebuilt Norway as the dark Svolvær A-frame cabin: aurora views crossfading red → green → pink, pane-shaped floor light, the a6400 (traced, matched to the author's reference crop) rising with the film, and an early-fading CNN cutting.
- 2026-12-08 — Built European Favourites as a flat sports-bar wall with Budapest on the projector and eight surrounding films, responsive frame groups, active-chapter muted loops and one main Watch button; removed the table and glasses.
- 2026-12-08 — Rebuilt Japan from the author's Shibuya reference: dusk/night city, crowded crossings, portrait film on the rounded 109 tower and four photos on QFRONT's landscape screen; retained wide and tall compositions.
- 2026-12-07 — Established Best Idea around the Abegondo shelter (ad display removed), the route map and the four-page credential lifting from the bench, with the Camino vlog on a rising iPhone; preserved photographed card edges and redacted the phone number/registration QR.
- 2026-12-07 — Redrew the Camino pack and duffel from product references as smaller, soft bags with flat handles and a slight lean, behind the map and credential; removed the duffel side logo.
- 2026-12-07 — Added "On Life & Living"; removed the Budapest Parliament, monument-statues and Tivoli triptych photos from the old Europe wall while retaining their files.
- 2026-12-06 — Finalised Worst Idea's two overlapping, untorn leg tickets with sharp 2D text, alongside the large seatback film screen and a second switched-off desktop seat; removed the route map.
- 2026-12-04 — Promoted Lifestyle journeys to the live page, split Best/Worst Idea, removed invented placeholder copy and fixed the camera roll's mobile entrance.
- 2026-12-04 — Named the Camino map stops Ferrol, Cabanas, Betanzos, Bruma, Sigüeiro and Santiago, retaining the author's traced route and using remaining pins only to shape it.
- 2026-12-04 — Restored full, uncropped 8:3 covers on cards and write-ups; retained shared cards and column heroes, restored the robot diptych and Travlah! wordmark, and updated cover recipes, alt text and catalogue.
- 2026-12-03 — Completed the Bookshelf with 23 supplied links, category-grouped lists, Extras above it and a drawn homepage shelf; refined per-type 3D objects, hover tipping, patterned backs and leaning-item paint order.
- 2026-12-02 — Replaced entrance animation with an in-place route crossfade and gliding navigation underline; retained home scroll restoration, native fragment landing, phone/dialog transitions and reduced-motion behaviour.
- 2026-12-01 — Aligned section indexes to the shared content width and made their page titles green.
- 2026-12-01 — Removed Systematic Portfolio Research and permanently redirected its route to `/projects`.
- 2026-12-01 — Expanded WIP project drafts with explicit author gaps; corrected Amazon's held-out-text caveat, Hack4Good's stub flows, JurAI's retrieval stores, Travlah!'s branch-only sync/refetch behaviour and StashPA's lack of Whisper.
- 2026-12-01 — Extended the voice guidance from author passages and revised State of the Strait, Room and Please Help Me while preserving evidence and unresolved author notes.
- 2026-12-01 — Unified homepage/index project covers, including illustrative Room glass rooms and Please Help Me deadline streams; retained Satellite crop forecasting's Sentinel-2 image.
- 2026-12-01 — Set project-interest rotation to 1.5 seconds, with synchronised highlights, interaction/visibility pauses and no click control.
- 2026-12-01 — Fixed the editor-wide failure caused by a non-conforming header comment in `travlah.ts`.
- 2026-11-30 — Merged Travla into Travlah!, preserving both repositories, Orbital/Vue sections and section anchors through a permanent redirect.
- 2026-11-30 — Removed the duplicate Local Calendar & Task Assistant and redirected it to Please Help Me.
- 2026-11-30 — Redesigned project covers from source material with varied techniques, refreshed provenance inputs and alt text, and documented the catalogue and rejected explorations in `docs/project-cover-designs.md`.
- 2026-11-24 — Published "State of Affairs" with approved prose, sources, revised ending, continuous layout, homepage pin and DTU photograph; shipped full-area Writing previews, two-line openings, shared hover actions and centred article figures.
- 2026-11-24 — Replaced CareerSphere with Room in the homepage selection and removed puzzle previews from the homepage while preserving both puzzle articles.
- 2026-11-23 — Renamed Extras to Writing, integrated real published entries into the homepage and retained experimental index/reading views at `?preview=writing`; documented the prototype.
- 2026-11-23 — Published the reviewed portfolio through GitHub/Vercel with five full write-ups and the five unresolved author notes; removed résumé access and kept development editor routes private.
- 2026-11-23 — Refreshed Background from the master résumé, added the Fintech research role, corrected education wording and inaccessible source links, and recorded Teaching & Contract Work as concluded in 2026.
- 2026-11-23 — Renamed the scheduler to Please Help Me and the crop project to Satellite crop forecasting, retaining their routes and research scope.
- 2026-11-19 — Completed source-audited CareerSphere, scheduler, crop and GDELT accounts; retained GDELT's negative confirmatory result, clarified evidence/ownership limits and kept unfinished public write-ups behind WIP placeholders.
- 2026-11-19 — Extended State of the Strait with diagnostic figures, satellite-only comparison and the fixed repair study, retaining negative checks and evaluation limits; evidence in `docs/writeup-source-audit-2026-11-19.md` and the research checkout's `bunker/` reports.
- 2026-11-19 — Formalised the case-study template and enforced year-only project periods in content validation and the local editor.
- 2026-11-16 — Refreshed the scheduler account with six candidate strategies, ranked previews, preference evidence and a sample-week calendar capture, keeping real-world benefits unmeasured.
- 2026-11-16 — Finalised the handwritten intro name, author-supplied final-year subtitle and separate "Looking into" project heading; removed the rejected subtext and green navigation trial.
- 2026-11-15 — Added Satellite crop forecasting with source-backed figures and explicit weather/satellite evaluation limits; selected its real Haut-Rhin Sentinel-2 observation for the homepage.
- 2026-11-15 — Consolidated NUS contract roles, applied author-confirmed Background ranges and A-level result, simplified timeline headers and corrected the Synapxe logo treatment.
- 2026-11-15 — Simplified project metadata and section headers, removing visible lifecycle badges and redundant summaries/counts while retaining factual source records.
- 2026-11-15 — Imported the résumé project selection and revised existing accounts from supplied contributions/results; recorded source mapping in `docs/local-project-inventory.md`.
- 2026-11-15 — Applied the author's conversational voice to project content and introduced descriptive author-input markers for missing motive, context and decisions.
- 2026-11-14 — Completed the author-selected warm, open redesign with horizontal navigation and retained polaroids, replacing plywood/pegboard styling (historical design item P10).
- 2026-11-03 — Established deterministic cover generation, provenance/hash validation, contextual typography and card-size review tooling in `docs/project-banner-guide.md`.
- 2026-11-03 — Removed the rejected doodle annotation trial and Projects closing slogan.
- 2026-11-02 — Cleaned imported project explanations and evidence limits, added sourced research figures and standardised validated lifecycle metadata.
- 2026-10-30 — Established a compact homepage with dedicated Projects, Background, Writing and Lifestyle indexes, preserving detail routes and fragment anchors.
- 2026-10-29 — P02/P03/P07: added shareable detail routes, typed per-entry content and shared article blocks for prose, figures and maths.
- 2026-10-29 — P05/P06: made reading layouts responsive, removed article clipping and added optimised Writing images while preserving originals.
- 2026-10-29 — Added accessible Lifestyle image browsing with keyboard controls and focus return.
- 2026-10-29 — P08: refreshed repository guidance, npm/lockfile conventions and content validation.
- 2026-10-29 — Established this backlog and saved the baseline on `codex/portfolio-case-studies` at `a47c901`.
