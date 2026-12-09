# Generating project covers

Read [cover designs](project-cover-designs.md) for approved treatments, exceptions and rejections.

## Contract

- Generate 1600 × 600 WebP through `scripts/generate-project-covers.mjs`, using `bannerSpec` in `scripts/lib/banner-layout.mjs`: quality 90, effort 6; Sharp is pinned to 0.33.5.
- Output: `public/images/projects/banners/<slug>.webp`. Cards and article heroes show the full 8:3 composition since 4 December 2026; fill the outer bands.
- Preserve image/logo proportions, graph geometry, data values, units and class meanings. Source crops/recolouring need provenance; page cropping is not a design requirement.
- Commit recipes, inputs, outputs and manifest together. Never hand-edit generated WebPs or manifest.

## Workflow

1. Inspect suitable source evidence and write a brief: slug, visual purpose, source/run/date, evidence type, technique/palette, geometry, alt text, limitations and permissions/credit. Prefer project material; never invent measurements, captures or private content.
2. Store images in `public/images/projects/` or `banner-sources/`; register them through `source()`. Store derived data in `scripts/project-cover-data/snapshot.json` with source qualifications in its README. Refresh evidence deliberately, not for typography changes. Generation reads checked-in inputs only.
3. Add `artDirection` and a scoped recipe; reuse helpers and call `await write(slug, svg(body, background), alt, basis)`. Use uniform spatial scaling, `placed()` for bleeds and measured typography. Preserve documented identity exceptions; do not add a generic caption overlay.
4. Set the project's `cover` path and `coverAlt` to the generated manifest values; register new projects in `src/content/projects/index.ts`. Update the design catalogue/source map and any article prose describing the cover.

From the repository root:

```sh
npm run generate:covers
npm run check:content
npm run preview:covers
```

`npm run check:covers` runs asset checks alone. Validation checks dimensions, hashes, input/recipe fingerprints, provenance and missing/duplicate files. `write()` records size, hash, alt, basis and art direction; `project-covers.ts` adds the output hash to URLs for cache refresh. Offline generation is deterministic for its inputs/environment; platform fonts and encoders can change bytes.

`preview:covers` validates first, then creates ignored `.banner-preview/projects.webp` at approximately 440 × 165 per image. Inspect it and the homepage, `/projects` and article hero at desktop/phone widths: clear gesture, filled frame, readable type, uniform geometry, accurate qualifications and distinction from neighbours.

Review the diff/manifest for unrelated changes, save browser evidence and commit the complete asset change together. Run normal type/build checks when adding content or changing application code; stop the dev server before building because both use `.next`.
