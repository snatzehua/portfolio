# Creating a project banner

Use this workflow for every new project and every replacement cover. Keep the output and evidence rules consistent; choose the composition and typography to suit the project.

**Start with [`project-cover-designs.md`](project-cover-designs.md).** It holds the design language the author approved on 30 November 2026 (own material, no titles, fill the frame, vary the technique), the catalogue of every current cover and its technique, a reusable technique library, and the explorations that were rejected. This guide covers the mechanics.

## Output contract

- Compose at **1600 × 600** (8:3); export WebP with the shared `bannerSpec` in `scripts/lib/banner-layout.mjs` (quality 90, effort 6).
- Save to `public/images/projects/banners/<project-slug>.webp`. The slug must match the content entry.
- **Card-safe area (1 December 2026):** every card and project write-up shows covers at 1.6:1, a centre crop of x 320–1280; no page currently shows the full 8:3 frame. Keep everything the cover depends on (lettering, marks, the photographed subject) inside x 360–1240. The outer bands still need to fill the frame (bleed, texture or continuation) so the source file stays complete if a wider view returns.
- Fill the background edge to edge. Arrange the subject within that artboard; do not stretch a square image or graph into a wide rectangle.
- Preserve logos, image proportions, and graph geometry. For data, preserve values, units, baselines, class meanings, and necessary source qualifications.
- Generate through `scripts/generate-project-covers.mjs`. Commit the output and manifest alongside the recipe and its inputs. Do not hand-edit generated WebPs or `manifest.json`.

The generator rejects incorrectly sized compositions and missing descriptions. `check:content` also checks every project cover against the generated manifest. The validator checks output dimensions, file hashes, input and recipe fingerprints, provenance fields, and missing/duplicate files. These checks catch stale or inconsistent assets; visual review still determines whether the design works.

## 1. Choose evidence and a treatment

Inspect the project repository and its saved outputs first. Look for material that can *become* the image:

| Material | Example treatments | Existing reference |
| --- | --- | --- |
| Real imagery or captures | Photographic split, halftone, screens as hero, perspective screen | State of the Strait, Maze robot, Travla, Please Help Me |
| Brand identity | Identity, dot-matrix wordmark, icon pattern | CareerSphere, Room, Travlah, Hack4Good (reinstated gen 1) |
| Saved data | Full-bleed data graph, matrix mosaic, dot census, woven bands, lettering made of data | Bitcoin, HMM, BAF, GDELT |
| Text the system read or produced | Annotated document, editorial pull-quotes | JurAI, Amazon |
| Identifiers or prose only | Swiss type poster, linked note | None current (both retired; see the designs doc) |
| Nothing usable | Seeded abstract composition, labelled as abstract in `basis` | StashPA |

These are examples, not fixed templates; pick a technique not already overused in the set. Preserve original marks. Never manufacture measurements, screenshots, satellite features, or contact/calendar content to make a cover look complete. Covers carry no title or caption, so synthetic demos, crops and abstract compositions must be stated in `alt` and `basis`.

## 2. Write a short brief

Copy this into the project's working notes or a comment beside its generator block. Resolve the evidence questions before drawing.

```text
Project slug:
What the banner should communicate in one glance:
Source files / repository paths / saved run and date:
Evidence type: original branding | real imagery | saved result | synthetic demo | concept
Qualifiers that must appear in alt/basis (synthetic, crop, date, credit):
Technique (see project-cover-designs.md) and why it differs from neighbouring covers:
Typography / palette / visual reference:
Subject bounds and text area:
Aspect-ratio / axis / scale / crop rules:
Alt description (describe what is shown, including evidence limitations):
Provenance and permissions / required credit:
```

## 3. Implement one deterministic recipe

1. Keep original inputs in `public/images/projects/` or `banner-sources/`. Register source images through the generator's `source()` helper so their hashes are recorded. Keep numeric inputs in `scripts/project-cover-data/snapshot.json`, with their original source/run and qualifications documented in its README. Do not refresh all research data just to change typography.
2. Add an `artDirection` entry for the slug and a scoped composition block in `scripts/generate-project-covers.mjs`. Reuse its drawing and typography helpers, then call `await write(slug, svg(body, background), alt, basis)`. For an image-led banner, crop with Sharp to the artboard deliberately and composite the caption overlay before calling `write()`.
3. Use a **single scale on both axes** for spatial data (graphs, maps, photos). Crop past the edges rather than stretching. Cropping is a legitimate design move, as long as `basis` records it. Use `placed()` for overlays that bleed past the banner.
4. Fill the artboard; avoid large empty fields. Text that is material (statutes, reviews, tool names) may be small or clipped at the edges, but the overall gesture must read at card size. Measure set type with `sharp({ text })` instead of estimating widths, and check font resolution first (see the practical notes in `project-cover-designs.md`).
5. Set the content entry's `cover` to `/images/projects/banners/<slug>.webp` and `coverAlt` to the manifest `alt`. Search the write-up for sentences that describe the cover. Register the project in `src/content/projects/index.ts`. Add a catalogue row to `docs/project-cover-designs.md` and update the per-project source table in `scripts/project-cover-data/README.md`.

`write()` records dimensions, byte size, output hash, alt description, source basis, and art direction. The manifest also fingerprints source inputs and the generator/layout module. `src/content/project-covers.ts` uses the output hash to refresh cached banner URLs automatically.

## 4. Generate, validate, and review

From the repository root:

```sh
npm run generate:covers
npm run check:content
npm run preview:covers
```

The preview command first validates the assets, then writes **`.banner-preview/projects.webp`**, an ignored contact sheet at roughly desktop card size (440 × 165 per banner). `npm run check:covers` runs the asset checks on their own. Generation is offline and uses the checked-in inputs; output bytes can vary across platforms with different fonts or image libraries.

Review the contact sheet, then the real `/projects` page at desktop and phone widths:

- Does the overall gesture read at card size (a split, a word, a pattern, a picked-out item)?
- Does the material fill the card, with no large empty field or inset thumbnail frame?
- Does set type avoid collisions, and are deliberate clips at the edges rather than at the start of a line?
- Are graphs and images uniformly scaled, with crops recorded in `basis`?
- Do `alt` and `basis` carry the dates, credits, class meanings and synthetic, abstract or concept qualifiers that the image no longer shows?
- Does the alt description match the actual visual, and does the write-up avoid describing an old cover?
- Is the technique distinct from the covers around it in the grid?

Review `git diff`, including the manifest. A single-banner visual edit should not unexpectedly change other banners, source data, or project claims. Save a browser screenshot for the review and commit the recipe, inputs, generated assets, manifest, and relevant documentation together. Run the usual type/build checks when adding content or changing application code.
