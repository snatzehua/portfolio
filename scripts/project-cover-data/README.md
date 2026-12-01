# Deterministic project banners

Updated 30 November 2026. All eighteen covers are 1600×600 WebP images (Travla was merged into Travlah! on 30 November 2026 and its cover retired). Fifteen were redesigned on 30 November 2026 (see **Second-generation covers** below, and the design catalogue in [`docs/project-cover-designs.md`](../../docs/project-cover-designs.md)); CareerSphere and Satellite crop forecasting keep their first-generation recipes. The sections between here and the second-generation section describe the superseded first-generation covers and are kept as history.

## Rebuild

From the repository root, after `npm install`:

```sh
npm run generate:covers
npm run check:content
npm run preview:covers
```

The checked-in `snapshot.json`, original image assets, and generator are sufficient. Sharp 0.33.5 rasterises native SVG, crops source images, and encodes WebP. No generative image tool, network request, model training, source checkout, credentials, contacts, or personal calendar is required to rebuild the banners. The output manifest records source/input hashes and output hashes; rendering may vary with platform font/encoder libraries.

For new items, follow the [project banner guide](../../docs/project-banner-guide.md): source selection, a copyable brief, composition rules, integration, and visual review. `check:content` now includes banner integrity checks; `check:covers` runs them separately. `preview:covers` creates the ignored card-size contact sheet at `.banner-preview/projects.webp`.

The optional `capture-project-cover-data.py` refreshes the data snapshot from sibling source checkouts. It requires pandas, PyArrow, NumPy, NetworkX, and SciPy; the Bitcoin competition checkout's existing virtual environment supplied these for the original capture. Run it only when deliberately refreshing source evidence, then review the changed snapshot and source qualifications. It reads only the named source files, calculates the graph layout with seed 4, and does not run any models. Anonymous node positions/classes and indexed edges are retained; raw transaction identifiers are omitted.

## Per-project basis

| Cover | Source and method | Interpretation |
| --- | --- | --- |
| CareerSphere | Existing `careersphere-cover.svg`, built from the original team wordmark and globe icon | Actual branding, with the globe and wordmark recomposed on a shared centreline. |
| Systematic Portfolio | `systematic-portfolio/runs/demo-monthly/equity.csv` and `manifest.json`; strategy and benchmark indexed to 100, every fifth observation plus the final observation | **Seeded synthetic demo**, not actual market returns or strategy evidence. Saved run, not newly rerun. |
| State of the Strait | Existing `strait.webp` from `figures/s2_rgb_2026-10-24.png`; full-width southern crop and text overlay | Actual Sentinel-2 scene with cloud cover. Contains modified Copernicus Sentinel data (2026), accessed through Microsoft Planetary Computer. No generated ships or detection counts. |
| Bank Account Fraud | First-study `reports/baf-study-v1/monthly.csv`; development-month prevalence chart | Descriptive synthetic BAF development data, months 0–6; excludes the consumed holdout. No model-performance claim. |
| Bitcoin Fraud Graph | `train.parquet` (`txId`, `time_step`, `label` only) and `txs_edgelist.csv`; time step 28, 1,653 nodes, spring-layout seed 4 / 120 iterations matching the original figure recipe | Anonymised data structure with licit/illicit/unknown classes, not model predictions. Uniform scale preserves the saved layout's proportions; diagram distances have no quantitative meaning. |
| JurAI | Team README and pipeline figure | Compact illustration of the documented four jury/critic branches and report consolidation, not a product screenshot or a reliability claim. |
| Travlah | Original Vue app wordmark, retained as `travlah.webp`; route motif drawn in SVG | Actual wordmark; route is decorative, not a recorded itinerary. |
| Hack4Good | `frontend/hack4good/public/shopping_cart_icon.png`, participant/admin routes | Original cart asset and conceptual coupon graphic, not a real voucher, balance, or adoption result. |
| Local Calendar Assistant | `claude-pa/README.md` and calendar/task tool structure | Illustrative schedule grid; no real events, dates, or user data. |
| HMM POS Tagger | `project_files/trans_probs.txt`; selected tags N/V/A/R/D/P/O/^ | Saved smoothed transition probabilities, not accuracy. Subset is not renormalised; colour uses a square-root mapping over 0–1. |
| GDELT | Current `c-finance/README.md` final causal-model OOS table, at 0/5/10 bps | Recorded CAGR 1.09% / −0.74% / −2.54%, not legacy exploratory results and not newly executed tests. Common zero baseline. |
| OpenClaw | Existing portfolio project notes; no matching implementation checkout found | Deterministic **concept illustration**, not real contacts, a working implementation, or usage counts. |

Original article figures, source images, and older assets remain available. New covers live in `public/images/projects/banners/`; `manifest.json` includes descriptive alternatives and the source basis for each output. The site continues to expose the detailed figures inside each write-up.

## Contextual typography — 3 November 2026

The generator uses distinct typography and label placement for each kind of visual, recorded per image as `artDirection` in the manifest. CareerSphere and Travlah retain their original wordmarks. The satellite scene has a small lower-left monospaced sensor stamp; the Bitcoin graph preserves its original proportions beside a compact technical title and legend. Systematic Portfolio uses a terminal-like monospaced treatment. BAF and GDELT use serif report/editorial headings with monospaced quantitative labels; JurAI uses a serif legal-research treatment. Calendar and Hack4Good use humanist sans lettering, the HMM plate pairs mathematical serif lettering with conditional-probability notation, and OpenClaw uses a bookish note-page treatment.

Font families and fallbacks are recorded in the manifest. These changes affect only banner composition: the scientific data snapshot, values, classes, colour scales, original branding, and website typography are preserved. The satellite overlay uses a subtle lower-edge shade instead of a large title and full-image wash. Rendering still depends on available platform fonts; generated WebPs are committed so site visitors see the reviewed typography.

`src/content/project-covers.ts` adds the generated content hash to banner URLs in project cards and the featured overview. This invalidates browser/image-optimizer caches when artwork changes; canonical file paths remain unchanged in project records and validation.

Banner alignment was refined on 3 November 2026: CareerSphere’s original marks share a centreline, and the JurAI, Calendar, HMM, GDELT, and Connected notes text blocks are centred in their left-hand composition areas. The GDELT banner reads “GDELT Sentiment Analysis for Trades”. Source data, graph values, and original branding are unchanged.

## Résumé additions — 15 November 2026

Six covers were added without changing the earlier twelve image recipes or their scientific snapshot. Generator fingerprints were updated for the extended recipe.

| Cover | Basis | Interpretation |
| --- | --- | --- |
| Room | Author-supplied `room/docs/diagrams/room-architecture-editorial.svg` | System architecture plate on a white canvas, in its native 1600 × 1000 proportions. |
| StashPA | Supplied résumé and `projects/stashpa.md` | Generic saved-note illustration; no actual links, messages or private database content. |
| Please Help Me (`please-help-me`) | Actual app capture `scheduler-sample-week.png`, 16 November 2026 | Real interface with the built-in sample week in a temporary database. All records are demo data; not a scheduling benchmark or a personal calendar. |
| Amazon recommendations | Supplied résumé and `projects/amazon-recsys.md` | Sentiment feeding a ranking. Bar lengths are illustrative, not evaluation values. |
| Orbital Travla | Existing `public/images/travla.png` | Crop of the original poster’s actual mobile screens, distinct from the Vue Travlah wordmark. |
| Maze robot | Existing `public/images/robot.png` | Photograph of the actual mBot, kept in proportion. |

## Crop-yield research — 15 November 2026

`crop-yield-research` uses the complete saved `crop-yield-research/maize/outputs/selected_pilot_regions.png`, copied unchanged to `public/images/projects/crop-yield-regions.png`. The white research plate pairs a green serif title with the complete map at uniform scale. The figure shows five French pilot regions using GISCO boundaries and Agreste department aggregates; it is geography, not a yield prediction or crop-health result. Source hashes are captured by the generator. No research experiment or data download was rerun.

The Please Help Me banner was refreshed on 16 November 2026 to use the actual calendar capture instead of the earlier illustrative blocks. The complete screenshot retains its proportions beside a functional title. See `public/images/projects/README.md` for capture provenance.

## Second-generation covers — 30 November 2026

Designed with the author over several review rounds. Each cover is built from the project's own material and carries no title; the card supplies it. Qualifications live in each manifest entry's `alt` and `basis`, and in the project's `coverAlt`.

New inputs were captured by `capture-cover-sources.mjs` (in this directory) from sibling checkouts on 30 November 2026. Small derived data was merged into `snapshot.json` under the keys `posFull`, `gdeltDaily`, `bafVelocity` (which replaced `bafSample` the same day), `systematicHoldings`, `amazonStars` (which replaced `amazonReviews` the same day), `juraiEntities` and `straitCrop`, plus `robotCalibration` from the author-supplied Google Sheet, with source file hashes added to `sourceSha256`. Image and text inputs were written to `public/images/projects/banner-sources/`. The capture runs no models and makes no network requests. Earlier snapshot keys (`systematic`, `baf`, `pos`, `gdelt`) are retained but no longer drawn.

| Cover | Basis | Interpretation |
| --- | --- | --- |
| Bitcoin | Existing `bitcoin` snapshot (time step 28, layout seed 4) | Uniform 760 px/unit scale about the node centroid; outer branches cropped. Blue-slate ground (#2C3440) with off-white licit, light-clay illicit and slate-grey unlabelled nodes (author's choice). Data structure, not predictions. |
| GDELT | `c-finance/gkg_aggregate.csv` daily average tone, 3,796 days | Year-per-strip barcode, green above / clay below the median, saturating at the 2nd/98th percentiles; “TONE” mask in Futura Bold. Input signal, not a trading result. The recorded CAGR table remains in the write-up. |
| State of the Strait | `samples/singapore/s2_true_colour.png` and `s1_grd_vh.png` | Identical crop x1100 y820 1680×630 of the co-registered samples (Sentinel-1D pass 23 Oct 2026 06:47 SGT); radar contrast stretch; diagonal seam. Contains modified Copernicus Sentinel data (2026), processed via Microsoft Planetary Computer. |
| JurAI | `techjam-2025/.../USCA_SB976.txt`; USCA LightRAG graph node names | Sections 27001–27002 as ingested. Highlights are entity names normalised to running text (parentheticals and “regulations” dropped, “services or applications” singularised). Not a recorded citation or verdict. |
| HMM POS tagger | Complete `trans_probs.txt` (26 × 26) | Ten rows with the highest single transition, in table order; square-root colour scale to the table maximum, in a deep-green range inside an “HMM” pixel mask and a pale range outside. The letters are an overlay, not a data pattern. Not accuracy. |
| Bank Account Fraud | `Base.csv` `velocity_4w`, all rows, snapshot `bafVelocity` | 200-bin histogram per month 0–7 over the global range; ridges smoothed with a 7-bin triangular kernel on a shared square-root height scale. Descriptive drift only, not model results. |
| Systematic Portfolio | `runs/demo-monthly/momentum/holdings.csv` | 944 daily weights of SYNTH_A–D and cash, stacked; threads decorative. Seeded synthetic demo; weights, not returns. |
| Amazon recommendations | `bt4222-project` review sample + `user_item_sentiment.csv` | Snapshot `amazonStars`: star rating and DistilBERT SST-2 P(positive) (averaged per user–item) for the first 1,500 joined reviews in file order; no review text kept. Each review drawn as five stars filled to its rating and inked by score; stars inside an AMZN mask are full strength and the rest faded, a typographic overlay. Colour is the model's score, not the rating. |
| OpenClaw | None (illustrative) | Seeded faceted obsidian surface with glowing linked vertices; no project data. `banner-sources/openclaw-note.txt` was removed when the linked-note cover was replaced. |
| StashPA | None | Seeded abstract card stack (seed 11); no source checkout was inspected. |
| Maze robot | Existing `public/images/robot.png`; snapshot `robotCalibration` from the author-supplied Google Sheet “CG1111A mBot Colour Calibration” (tabs Test C1–C6, retrieved 30 November 2026) | Photo trimmed 45 px left and cropped to 560×600 at native resolution, unfiltered. All 126 readings typeset unaltered; R, G and B column groups tinted in their channel colours, numbers inked by value on one shared scale. Tile swatches are representative colours, not measurements. The sheet is not in a repository, so the capture script does not refresh it. |
| Please Help Me | None (illustrative, seed 6) | Deadline-stream ribbons approved by the author on 1 December 2026; no scheduler output or calendar data. `scheduler-sample-week.png` remains the homepage card image and a write-up figure. |
| Room | None (illustrative) | Overlapping glass rooms approved by the author on 1 December 2026, coloured from the Room logo, with a small “room.” wordmark. `banner-sources/room-logo.png` is still captured but no longer drawn. |
| Travlah | Existing `travlah.webp` wordmark (432×92) | Resampled to a 150-dot grid; a dot is lit where the mark covers over 40%. |
| Hack4Good | Existing `banner-sources/shopping-cart.png` | Reinstated first-generation composition, refined: cart icon, Futura wordmark, two fanned conceptual vouchers (seeded barcode) on teal. Not a screenshot or real voucher. |

Fonts: the recipes use Futura, Georgia, Courier New, Palatino and Menlo, which librsvg resolves on the author's Mac. Other platforms may substitute fonts, so the generated WebPs are committed.
