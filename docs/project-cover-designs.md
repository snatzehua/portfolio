# Project cover designs

Reference for anyone (human or agent) adding, changing or ideating a project cover. Read this before touching `scripts/generate-project-covers.mjs`; the mechanics (output contract, validation, review) are in [`project-banner-guide.md`](project-banner-guide.md), and per-cover provenance is in [`scripts/project-cover-data/README.md`](../scripts/project-cover-data/README.md).

Second-generation covers were designed with the author on 30 November 2026. Fifteen covers were redesigned; CareerSphere and Satellite crop forecasting keep their first-generation designs. The same day, Travla was merged into Travlah! (keeping the Travlah! dot-matrix logo), so its “screens as hero” cover was retired, and the author switched Bitcoin to the deep-green variant. Later that day the author removed the local calendar assistant as a duplicate of Please Help Me, along with its Swiss type poster. That leaves 17 covers. On 1 December 2026 the author replaced Room and Please Help Me with illustrative covers (glass rooms; deadline streams) chosen to show the underlying ideas rather than a logo or a screenshot.


**Card crop (1 December 2026).** Cards on the homepage and `/projects`, and the image at the top of each project write-up, all show a 1.6:1 centre crop (x 320–1280) of the 8:3 cover. Essential content sits inside x 360–1240; the outer bands are kept so the source frame stays complete, but no page currently shows them. AMZN, HMM, TONE, Travlah!, CareerSphere, Hack4Good and the robot diptych were reflowed that day to fit, keeping their original intent; Room's wordmark moved to x 380. See each recipe comment and the manifest `basis` for specifics.
## Design language

The author's direction, distilled from the review rounds:

1. **Build the cover from the project's own material.** Saved data, the actual text a system read, original photographs, real interface captures, original marks. The material *is* the image; it is cropped, re-coloured or re-typeset, never redrawn as a generic diagram.
2. **Avoid "cartoony" illustration.** When a project has no impressive imagery, do not draw icons, boxes-and-arrows or pipeline sketches of the idea. The author rejected a clean redraw of JurAI's jury/critic pipeline and a GDELT line chart for this reason. Look instead for raw material that can be set as texture or type: statute text, data rows, tool names, the write-up's own prose.
3. **No titles in the image.** The card and article already show the title, so covers carry no project name, subtitle, caption or legend. The retained first-generation covers (CareerSphere, Satellite crop forecasting, and the reinstated Hack4Good) are the exception, as is Room’s small lowercase “room.” wordmark, which the author asked for on 1 December 2026. Qualifications (synthetic data, crops, dates, credits) go in `alt`, `basis` and the write-up instead.
4. **Fill the frame.** Material should reach the edges or bleed past them. A large empty field reads as unfinished: the author rejected "STRAIT" lettered on plain white for exactly this.
5. **Vary the technique across the set.** (Lettering is now used three times, each by a different method: TONE cut from a barcode, HMM as pixel cells, AMZN as a star grid on charcoal. Treat a fourth as a strong reason to choose something else.) Each cover should use a different technique from its neighbours (see the catalogue). Lettering cut from material is a strong accent but should stay rare. The author also notes that a lone word such as "JURAI" can read awkwardly. Before adding a cover, check which techniques are already used and pick a different one, or a clearly different variant.
6. **Use the site palette by default.** Off-white `#F7F5EF`, charcoal `#272B28`, deep green `#244F3E`, clay `#B5653F`, sand `#EDEAE0`. Green marks the positive or highlighted class; clay marks the rare, negative or picked-out one. Brand-derived covers may use the brand's own colour (Travla orange, Room blue, CareerSphere black).
7. **It must read at card size** (about 440 × 165 px). Check `npm run preview:covers`. Fine text may be texture at that size, but the overall gesture (a split, a word, a pattern, a single highlighted item) must be clear.
8. **Stay honest.** Illustrative covers are allowed where the author asks to go past the evidence (OpenClaw, 30 November 2026; Room and Please Help Me, 1 December 2026), but they must not look like data and must say "illustrative" in `alt` and `basis`. Never fabricate measurements, screens, satellite features, messages or calendar data. Crops and re-colouring are fine, but document them. Synthetic or abstract covers say so in `alt`/`basis`. Do not read private logs: `claude-pa/calls.jsonl` contains personal calendar traffic and was deliberately not used.

## Catalogue

| Project | Technique | Material | Notes |
| --- | --- | --- | --- |
| CareerSphere | Identity (gen 1, retained) | Original globe and wordmark | Author's "keep" set. |
| Satellite crop forecasting | Research plate (gen 1, retained) | Saved pilot-region map | Author's "keep" set; homepage card uses the Sentinel-2 Haut-Rhin image instead. |
| Bitcoin fraud graph | **Full-bleed data graph** | Saved transaction graph, time step 28 | Blue-slate ground `#2C3440`: licit off-white, illicit light clay `#E09A6E`, unlabelled slate grey, translucent off-white edges; uniform scale past the edges. History: off-white, then deep green, then the author asked for a more nuanced ground to complement the gold and white and chose slate over midnight `#1C2633`, petrol, aubergine and espresso. Slate sits close to BAF's charcoal in brightness, so keep those two covers' grounds distinct if either changes. |
| GDELT | **Lettering made of data** | 11 years of daily tone as a year-per-strip barcode | "TONE" in Futura Bold cut from the barcode; faint barcode outside. Author: keep for now. |
| State of the Strait | **Photographic split** | Co-registered Sentinel-2 and Sentinel-1 crops of Singapore's anchorages | Diagonal seam: haze/cloud on the left, ships as radar points on the right. Author chose it over the specimen grid. |
| JurAI | **Annotated document** | SB-976 text the system ingested; California LightRAG entity names | Courier page, entity terms highlighted in green. Author chose this over lettered and redacted versions. |
| HMM POS tagger | **Lettering made of data (pixel mask)** | Full 26×26 transition table, ten most concentrated rows | "HMM" spelled as a 2-cell-stroke pixel mask on the square-cell grid: cells inside the letters run mid to deep green, cells outside off-white to pale green, each still shaded by its own probability. Replaced the plain mosaic on 30 November 2026 because it was not clear enough. A second use of lettering after GDELT, but by a different method (pixel cells, not a font cut from a texture). |
| Bank Account Fraud | **Drift ridgeline** | `velocity_4w` for all 1,000,000 applications, histogram per month | Eight off-white ridges on deep green, month 0 at the top, peaks walking right to left; month 7 (held-out evaluation) ends in a narrow spike. Shows the drift (KS 0.90, months 0 vs 6) behind the study's recency question. Replaced the charcoal dot census on 30 November 2026; a fraud-rate mosaic was tried but nearly uniform (~1%). |
| Amazon recommendations | **Lettering made of data (star grid)** | Star rating and the project's DistilBERT P(positive) for the first 1,500 joined reviews (file order, no text) | Each review is five stars filled to its rating and inked by sentiment; groups run edge to edge with no gap; stars inside a Futura AMZN mask are full strength (empty stars there get a darker 2 px outline to close the gaps), the rest fade to 22%. A charcoal letter ground was tried and removed at the author's request. Some five-star reviews show in clay (the model scores about 28% of five-star reviews negative), which is deliberate and stated in `alt`. Replaced the pull-quotes on 30 November 2026; the author also saw a receipt of the content-based notebook's output and rating bands sorted by sentiment. |
| OpenClaw | **Obsidian (illustrative)** | None: no repository or saved output | Faceted blue-black volcanic glass (a nod to the Obsidian app; the author preferred it to a green-black variant), seeded jittered-grid triangulation lit from one direction; sixteen glowing vertices joined to their two nearest glowing neighbours by fine green threads. Replaced the linked-note page on 30 November 2026, after the author asked to innovate past the evidence; also tried: graph view of the write-up's words (clumpy, too close to Bitcoin), a reviewed-change diff, business cards joined by thread. |
| StashPA | **Generative stack** | None (no source checkout) | Seeded fan of blank index cards, one green. Explicitly abstract; replace it if source material becomes available. |
| Maze robot | **Photo and data table diptych** | Original 661 px photograph; the team's colour-calibration sheet (six runs, author-supplied Google Sheet) | Colour photo at native resolution (no enlargement, no filter) on the left 35%; every R/G/B reading typeset in Menlo on the right; each channel's six columns sit on a tint of that channel, and each number is inked from pale to the channel colour on one shared 0–max scale (author's request), so faint red readings and strong green ones compare honestly. Swatches are representative tile colours. Replaced a green halftone close-up the same day: the robot was hard to recognise and the cover said nothing about the maze logic. |
| Please Help Me | **Deadline streams (illustrative)** | None drawn: an interpretation of tasks split into sessions before their deadlines | Nine seeded ribbons in the site palette plus gold and blue enter wide from the left, split into two to four thinner session strands and narrow as they run toward four deadline points, on off-white. The author asked for the black deadline lines to be removed, so the strands end in square cuts. Replaced the perspective screen on 1 December 2026; the homepage card still uses the real sample-week capture through `project-card.tsx`. Also tried: six candidate weeks, a flat screen crop, a packed-week grid and a one-lane-per-task variant (read as a Gantt chart). |
| Room | **Glass rooms (illustrative)** | None drawn: an interpretation of two agents’ workspaces overlapping | Two translucent isometric rooms, Room blue `#1F5BFF` and clay, overlap on a lit shared floor, cropped by the bottom and right edges, on pale blue `#EEF2FB`. A small lowercase navy “room.” in Futura Bold sits bottom left at the author’s request (a title exception). Replaced the centred logo on 1 December 2026. Also tried: a blue duotone of the hackathon photo, two branches as a transit map, moiré ripples from two sources, and larger wordmarks beside or behind the glass. |
| Travlah | **Dot-matrix wordmark** | Original 432 × 92 wordmark | Low resolution turned into a departure-board dot grid on charcoal. |
| Hack4Good | **Reinstated identity (gen 1, refined)** | The app's own cart icon; voucher/minimart routes | The author reinstated the first-generation layout: cart icon, “Hack4Good / Voucher marketplace” in Futura on teal `#244C50`, and two fanned gold vouchers (notches, perforation, VOUCHER stub, seeded barcode) with soft shadows bleeding off the right. It carries a title, like the other kept first-generation covers. Replaced the cart-icon wallpaper on 30 November 2026. The partner charity's logo was deliberately not used. |

## Technique library

Each technique lives in a scoped block in the generator. Reuse it, but vary the parameters so no two covers look alike.

- **Full-bleed data graph.** Scale a saved layout uniformly past the edges and centre it on the data's centroid. Use thin translucent charcoal edges and class colours from the palette. Never stretch axes independently.
- **Lettering made of data.** `wordMask()` builds a Futura Bold mask; composite the data image through it with `dest-in`, over a version faded by a translucent background layer. Best when the material is a dense, colourful texture. Text-only material such as statutes reads poorly inside letters.
- **Photographic split.** Two co-registered views of the same scene (sensors, before/after, versions) meeting at a diagonal seam. Use identical crops so features continue across the line.
- **Annotated document.** Monospaced source text in two columns with highlighted spans that come from the project's own output (extracted entities, matched clauses). Highlight terms across line wraps, or the gaps look like bugs.
- **Matrix mosaic.** Square cells and a colour scale running to the observed maximum. Crop rows rather than squashing cells. A pixel-letter mask can pick a word out of the cells (HMM) while every cell keeps its own value; state in `basis` that the letters are an overlay, not a pattern in the data.
- **Dot census.** One mark per record to show a rate (rarity, imbalance). Order the records meaningfully and enlarge the rare class. (Used for BAF until it was replaced by the ridgeline.)
- **Drift ridgeline.** One filled ridge per period of a single variable's distribution, stacked and overlapping, drawn on one shared height scale. Shows change over time without axes; let the first ridge bleed off the top.
- **Woven bands.** Stacked proportions over time at full height, crossed by fine translucent threads.
- **Editorial pull-quotes.** A few real sentences at large size, bleeding off the right edge, inked by a real score. Keep every opening quote mark visible; clipping the start of a line hurts more than clipping the end.
- **Swiss type poster.** Real identifiers (tool names, routes, commands) in heavy display type. Measure widths with `sharp({ text })` rather than estimating. (Used for the calendar assistant until that project was removed.)
- **Linked note.** Real prose with a few styled spans. Word widths are measured the same way.
- **Halftone.** A dot screen from a greyscale photo. A coarse pitch hides upscaling and turns a small photo into a full-bleed one. (Used for the maze robot until it was replaced; at card size a close-up halftone lost the subject.)
- **Photo and data table diptych.** An uneven split: a small original photo at native resolution beside the project's own measurements typeset as a table, with each column group tinted by what it measures and values inked by magnitude. Use when the photo is too small to fill the banner and the data has a clear story.
- **Screens as hero / perspective screen.** (Screens as hero was used for Travla until the merge; its recipe is in the generator's history.) Real captures, either cut out with a rounded mask and tilted, or sheared with `affine()` and given a soft shadow.
- **Dot-matrix wordmark.** Resample a small raster mark onto a lit/unlit dot grid.
- **Icon pattern.** Tile an original asset as wallpaper and pick one out. (Used for Hack4Good until the author reinstated its first-generation cover.)
- **Star grid lettering.** One glyph group per record (here five stars filled to a rating); records inside a word mask are drawn at full strength and the rest faded. A solid dark cell behind the letters reads more strongly at card size, but the author preferred no ground.
- **Glass volumes (illustrative).** Translucent isometric boxes with gradient faces and fine outlines; their overlap is lit to show shared space.
- **Ribbon streams (illustrative).** Wide bands split into thinner strands along cubic curves and converge on a few points; seeded so the layout is stable.
- **Faceted material (illustrative).** A seeded triangulated surface shaded by a single light direction to suggest a material named by the project (obsidian glass), with a few glowing vertices linked as a network.
- **Generative stack.** A seeded abstract composition. Use it only when a project has no usable material, and say so in `basis`.

Untried ideas worth considering for future covers:

- a redacted document, with everything but the extracted terms blacked out (tried for JurAI and liked, but not chosen);
- a specimen grid of real detection chips with their coordinates (busy at card size, but strong as an in-article figure);
- the project's own code or configuration set as concrete poetry;
- an annotated screenshot crop;
- a time-lapse strip of saved outputs;
- a contour or terrain plot of a saved surface.

## Rejected explorations (and why)

- **Amazon pull-quotes, user × product sparsity grid, star grid without lettering:** the quotes were replaced at the author's request; the sparsity grid left the banner nearly empty; the plain star grid was superseded by AMZN. The receipt of the TF-IDF baseline's real output remains a good idea for a project with a saved per-user recommendation list.
- **Embedding map:** the saved GMF pretrain weights in `bt4222-project` are all zeros, so there was nothing to plot.

- **First generation** (title on the left, small diagram on the right): repeated the card title, used colours that clashed with the site, had unreadable small labels and placeholder art (blank notes, invented bars, empty grids).
- **JurAI pipeline redraw and GDELT tone line chart:** "a bit cartoony". Clean but generic.
- **JurAI entity graph as words:** labels overlapped into clutter.
- **"STRAIT" lettered radar:** the plain white field outside the letters felt empty.
- **"JURAI" statute lettering:** the word reads awkwardly on its own. The author preferred the highlighted page without it.
- **Hormuz specimen grid:** honest and interesting, but busy at card size.
- **GDELT ledger of raw rows:** read as a spreadsheet, and one colour throughout.

## Practical notes

- **Fonts:** librsvg (via Sharp) resolves only some system faces. Futura, Georgia, Courier New, Menlo and Palatino work on the author's Mac; DIN Condensed, Avenir Next and Helvetica Neue silently fall back to Helvetica. Render a font test before choosing a display face. Outputs are committed, so visitors always see the reviewed rendering.
- **Overlays larger than the banner:** Sharp rejects composite inputs bigger than the base. Use `placed()`, which crops an overlay to the visible window, and negative offsets for bleeds.
- **Inputs live in the repo:** small derived data goes in `snapshot.json` and copied or cropped images in `public/images/projects/banner-sources/`. `scripts/project-cover-data/capture-cover-sources.mjs` refreshes them from sibling checkouts; do not read sibling repositories from the generator.
- **The prose must agree with the cover:** when a cover changes, search the write-ups for "the cover" (GDELT and Room each had such a sentence). Then sync each project's `coverAlt` with the manifest `alt`.
