# Project cover designs

Recipes: `scripts/generate-project-covers.mjs`. Provenance: checked-in cover data and `public/images/projects/banners/manifest.json`. Mechanics: [banner guide](project-banner-guide.md).

Since 4 December 2026, generated covers use the full **1600 × 600, 8:3 frame** on cards and article heroes; there is no centre-crop safe area. Treat outer bands as visible composition.

## Design language

- Use project material: saved data, ingested text, photographs, captures and original marks. Avoid generic cartoons, icons and pipeline redraws.
- No added titles/captions/legends. Retained identity marks, CareerSphere/crop/Hack4Good first-generation designs and author-requested “room.” are exceptions.
- Fill the frame and preserve geometry. Vary neighbouring techniques; TONE, HMM and AMZN already use three distinct lettering methods.
- Default palette: off-white `#F7F5EF`, charcoal `#272B28`, green `#244F3E`, clay `#B5653F`, sand `#EDEAE0`; retain justified brand colours.
- Read at roughly 440 × 165. Put evidence type, dates, credits and transformations in `alt`/`basis`, not tiny labels.
- Never fabricate measurements, screens or private content. OpenClaw, Room and Please Help Me have author-approved illustrative treatments; StashPA is abstract. Label these explicitly. Private calendar logs are not cover inputs.

## Current catalogue

- **CareerSphere:** retained original globe/wordmark on black; author said keep.
- **Satellite crop forecasting:** retained complete five-region research map/title, uniformly scaled; geography, not forecast/health evidence. The project print (`ProjectPrint`) uses the Haut-Rhin Sentinel-2 context image on both surfaces (homepage and `/projects`); the article retains the generated research plate.
- **Bitcoin:** full-bleed anonymised time-step-28 graph, 1,653 nodes, seeded layout; structure, not predictions or meaningful geometric distance. Current blue-slate `#2C3440`, off-white licit, light-clay illicit, grey unlabelled; uniform scale and cropped branches. Author moved from off-white/deep green to slate over midnight, petrol, aubergine and espresso. Keep its ground distinct from BAF.
- **GDELT:** TONE cut from eleven annual strips of daily tone; faint barcode continues outside. Green/clay relative to median, percentile saturation, gaps are missing dates. Input signal, not trading results. Author: keep for now.
- **Strait:** diagonal, co-registered Singapore Sentinel-2/Sentinel-1 split; identical source crops, radar contrast stretch, Copernicus credit. Chosen over specimen grid.
- **JurAI:** Courier SB-976 page highlighting normalised entities from the past-verdict graph; source text, not recorded citations/verdicts. Chosen over lettering/redaction.
- **HMM:** green pixel-mask lettering on saved probabilities; current recipe selects 17 rows from the 26×26 table, wraps columns and preserves square cells/value shading. Letters are an overlay, not a discovered pattern or accuracy. Plain mosaic rejected as unclear.
- **BAF:** eight off-white `velocity_4w` ridges on deep green, all million applications, months 0–7; shared square-root height scale and smoothing. Descriptive drift, not performance; month 7 is the consumed holdout. Replaced charcoal dot census; ~1% fraud mosaic was nearly uniform.
- **Amazon:** AMZN in review-star groups; current frame draws 660 of the captured first 1,500 joined reviews, in file order. Ratings fill stars; DistilBERT sentiment colours them, including clay five-star reviews. Lettering is an overlay. Author removed charcoal letter backing; empty stars retain stronger outlines. Replaced pull-quotes; receipt/rating-band alternatives were shown.
- **OpenClaw:** explicitly illustrative blue-black faceted obsidian, sixteen linked glowing vertices, seeded triangulation. Author preferred blue-black over green-black and authorised moving beyond available evidence. No project output. Replaced linked prose; word graph was clumpy/too close to Bitcoin; diff and thread-linked cards were explored.
- **StashPA:** seeded blank-card fan, one green, on sand; abstract, no messages/data or inspected cover-source checkout. Replace if suitable source material becomes available.
- **Maze robot:** native-resolution, unfiltered photo at left; all 126 readings from six calibration runs at right. R/G/B tints and one shared magnitude scale were author-requested; tile swatches are representative, not measured colours. Restored full diptych on 4 December. Halftone close-up lost recognition and said little about maze logic.
- **Please Help Me:** illustrative nine task ribbons split into session strands approaching four deadlines, on sand. Author removed black deadline lines; strands end square. Replaced perspective screenshot on 1 December. Six candidate weeks, flat screenshot, packed grid and task lanes were explored; lanes read as Gantt. Sample-week screenshot remains article evidence.
- **Room:** illustrative blue/clay glass rooms overlap on a lit floor, pale-blue ground; small navy “room.” requested by author. Replaced centred logo on 1 December. Photo duotone, transit branches, moiré and larger side/behind wordmarks were explored.
- **Travlah!:** original 432×92 black wordmark enlarged 2× with sharpened edge, on sand. Author replaced dot-matrix board and rejected white ground on 4 December.
- **Protocol emulator ASIC:** illustrative die plan (seed 7) on charcoal `#24282A` (author moved it off deep green, 15 December 2026): an 8×4 tile macro in off-white lines with the competition's 24 digital pins on three sides and clock/reset on top, clay square waves running to both edges. No RTL or layout exists yet (15 December 2026); replace with the project's own material (GDS render, waveform trace) once it exists.
- **Optiver QuantFocus 2027:** illustrative tick data (seed 19) on sand: a generated random walk drawn as stepped bid (green) and ask (clay) lines, spread shaded between, clock ticks along the foot (author asked for tick data over the first field-name lanes, 15 December 2026). Not assessment data: no symbols, results or strategy, and no assessment material reproduced, while the assessment is open (due 22 January 2027).
- **Hack4Good:** reinstated cart identity and Futura title on teal; two fanned gold vouchers plus a third bleeding bottom-left. Vouchers/barcodes are conceptual, not real balances or transactions. Replaced cart wallpaper; partner charity logo deliberately excluded.

## Technique library

- **Graph:** saved layout, centroid framing, uniform scale, translucent edges and explicit class colours.
- **Data lettering:** `wordMask()` plus `dest-in` over faded material; dense textures work better than statute text. **Star lettering:** one rating group per record, score-coloured; avoid solid backing here.
- **Photographic split:** identical crops of registered views meeting diagonally.
- **Annotated document:** real text and output-derived highlights, including across line wraps.
- **Matrix:** square cells, observed-value scale; select rows rather than distort. Declare letter overlays.
- **Dot census / ridgeline / woven bands:** meaningful record order and rare-class emphasis / shared distribution scale / temporal proportions crossed by fine threads.
- **Pull-quotes / Swiss identifiers / linked prose:** actual text, measured widths, visible opening marks; edge clipping may be intentional.
- **Halftone / photo-table diptych:** coarse dots can disguise enlargement but lose subjects; native photo beside real measurements avoids enlargement.
- **Screens / dot-matrix mark / icon pattern:** real captures with masks/perspective; resampled original marks; tiled original assets.
- **Glass / ribbons / faceted surfaces / card stacks:** seeded illustrative or abstract compositions, explicitly qualified.

## Rejections and remaining ideas

- Repetitive first-generation title-plus-diagram layouts: duplicate titles, clashing colour, tiny labels and placeholder art; retained exceptions above remain deliberate.
- JurAI pipeline and GDELT line chart: “cartoony”; JurAI word graph: overlapping clutter; lone JURAI statute lettering: awkward.
- STRAIT radar lettering: empty white field; Hormuz specimen grid: busy at card size; GDELT raw ledger: spreadsheet-like, monochrome.
- Amazon quotes replaced by request; sparsity grid nearly empty; plain stars superseded by AMZN. GMF embedding plot unusable because saved pretrain weights were all zero.
- Retired: Travla screen hero after merge; Local Calendar Assistant Swiss poster after removal.
- Possible reuse: liked-but-unselected JurAI redaction, specimen chips inside articles, real recommendation receipt, code/configuration typography, annotated captures, time strips and saved-surface contours.

Font resolution needs a render check: Futura, Georgia, Courier New, Menlo and Palatino worked on the author's Mac; DIN Condensed, Avenir Next and Helvetica Neue fell back. Measure type with `sharp({ text })`; use `placed()` for oversized overlays. Generator inputs stay inside the repo; source-refresh scripts are separate. When changing artwork, synchronise `coverAlt`, manifest and any prose describing the cover.
