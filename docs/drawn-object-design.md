# Drawn objects and Lifestyle scenes

Read before adding or restyling a drawn object or scroll scene: the homepage Bookshelf and the Lifestyle chapters (`src/components/lifestyle-journeys/`). Project covers have their own guide (`docs/project-cover-designs.md`). Rendering detail lives in each component's header comment; this file keeps the design language and the decisions to respect.

## The look

- **One physical object that suits the media**, and media live inside it (a film plays on a screen, never over a hero image). Real material from the author beats a drawing of the place (a drawn trail and boots were rejected as ugly).
- **Lightly 3D, seen from just above, light from the front left**: lit faces and edges left and top, shade right, cast shadows back and right. Exceptions are lit by their scene (the forge from below; Norway only by the aurora behind the window).
- **Restrained surfaces**: a few soft gradients, a 1px highlight on lit edges, a darker shaded edge, fine grain where the material has it. No regular dot grids, noisy texture stacks, glows or halos.
- **Grounded**: a tight contact shadow plus a softer cast shadow; hanging things have a peg, string or hook.
- **Two or three real construction details**, not every one. Materials match the subject.
- **Text on objects is only what the author supplied**: blank plaques and grey bars rather than invented names, times, routes or prices.

## Building

- One component and CSS module per object; the scene positions it through a wrapper in the scene's module, so the object is position-agnostic. Size its inside in container units (`cqi`/`cqw`).
- Pure CSS and inline SVG; the only images are the author's photos and films. Draw tapers and fabric as flat SVG with consistent projection rather than forcing `preserve-3d`.
- Static artwork is drawn once (one SVG, paths grouped per layer, no per-item nodes). Perspective drawings place lines from one eye: e.g. Norway works in window units with every line parallel to the A as the A scaled about the eye.
- Never transform or mask the element around a video or `next/image` (it rasterises the media at fractional sizes and bleeds the edges); keep media pixel-aligned with a 2px black inset round films.
- Decorative parts are `aria-hidden`; meaningful drawings get `role="img"` and a label; photos stay real links for the shared viewer (`Photo` in `scene.tsx`).

## Scroll choreography

- Each chapter is a tall `<section data-scene>` with a sticky stage; the next slides up over it. `journey-scroller.tsx` sets `--enter`, `--p` (0→1 over the chapter) and `--leave`. Derive phases with `clamp()` and drive transforms from them so scrolling back reverses; for keyframes, pause and seek with a per-element `--k`.
- The base style is the finished state: with reduced motion nothing is set and every scene shows complete.
- Sequences read as one physical action at a time (a map picked up and unfolded, a card dealt). No hover motion unless it means something for the object.
- Performance: transform and opacity only; no filters, blurs or blend modes on moving elements; small DOM; `will-change` only while the chapter is active. Ambient film loops only while the chapter is active, on desktop, without reduced motion or data saver.
- Photos: never magnified past their source pixels at the device's pixel ratio; no AI-upscaled versions.
- Each scene has its own palette with legible text and works at 390px (hide secondary objects on phones rather than shrinking everything).

## Checking

Chrome at 1440×900 and 390×844 (plus a wide and a tall screen for full-bleed scenes) at several scroll fractions and with reduced motion; zoomed crops of edges and corners; no console errors; compare traced material with the author's source; measure frame times for heavy scenes; `npm run typecheck`.

## Homepage Bookshelf (`home-bookshelf.tsx`, `shelf` rules in `portfolio/styles.css`)

One object per entry type on a painted plank (hardback books, paperback essays, clipped paper stacks, magazines for articles, a handwritten video cassette, audio cassettes for podcasts, ring binders for tools, tied scrolls for other links), standing together by category in one continuous row. Objects are seen from just above with tops visible; scrolls are true cylinders; hover tips an item's top towards the viewer. The last item leans on the bookend, pivoting on its bottom-right corner so it never dips into the plank, turned slightly so its back cover (a generic per-type pattern, no text; none for scrolls) shows in the wedge; it always paints beneath its neighbours, even on hover.

## Lifestyle chapters

### 01 Norway (`norway-scene.tsx`, `a-frame.tsx`, `gable-window.tsx`, `vlog-camera.tsx`, `norway.module.css`)

- Inside the A-frame cabin the author stayed in at Svolvær, at night, drawn after a frame of their clip. Context: a rural aurora tour by bus; the green photo was taken by phone against the bus window.
- The room has no light of its own. The gable window is centred and as large as the room allows (floor line 87svh, height ≤ 80svh); its view pans with scroll and crossfades red → green → pink aurora, and one glow per colour crossfades onto the room. The floor light is the panes' cast shape: dark against the sill, one patch per pane, timber shadows fully dark back to their feet, fading with distance; none on phones.
- The A-frame: rafters deeper than the window frame, a tie beam behind the transom, and both roof slopes boarded along the cabin's length (parallel to the floor), running back towards the viewer in one-point perspective. The ceiling is as dark as the room (a lighter version was rejected); the rafters fade more gently so the timber reads.
- The window: backlit pine joinery with mitred corners, its inner faces visible down to the glass, a dark glass line, no handle, no curtains.
- The author's screenshot of the CNN solar-storm article, used as is, sits flat and centred near the top as the chapter arrives, links to the article, and fades out quickly (`--cf`); hidden with reduced motion.
- At the end the author's Sony a6400 rises, large and centred, turned slightly, playing "Gino's Arctic Adventure". It is traced from the author's product photo with its printed labels; the grip end was matched to an author-supplied crop of the real camera's back. Keep that geometry. It sits in the room's light (lightly, at the author's request): a soft darkening over the body, deeper away from the window, the aurora rim on top, and a soft, barely offset shadow; the film keeps its own light.

### 02 Best Idea, Spain on foot (`spain-scene.tsx`, `credential.tsx`, `camino-map.tsx`, `bus-stop.tsx`, `waymarker.tsx`, `pack.tsx`, `iphone.tsx`)

- Told by the author's own pilgrim credential: photographs straightened from their true corners and evened, real edges kept, the phone number and personal QR code painted out, nothing else altered. An accordion in CSS 3D; on phones two pages show at a time.
- Sequence: the folded route map (traced from the author's map; road-atlas print with real towns and schematic roads at approximate positions) lifts from the bench, stands centred and unfolds, drawing the route; then the credential lifts from the bench, grows into place beside the title and opens page by page; meanwhile an iPhone rises playing the Camino vlog.
- Setting: the glass bus shelter at Abegondo after the author's photo, cut to two panes, with illegible notices (grey bars), no council lettering, no ad display and no pavement; a granite waymarker after the author's photo (blank plaque); the author's pack and duffel after their product photos, small, painting behind the map and credential (duffel side logo removed; pack leaning about 1.5°). Phones hide the shelter, marker and map.
- Rejected: other phone placements, a fifth page, a tucked print, the cover photo, per-day stamp clips.

### 03 Worst Idea, Amsterdam → Rome (`route-scene.tsx`, `seatback.tsx`)

Two FlixBus leg tickets (Amsterdam → Milano behind, Milano → Roma in front), stubs attached, original layout, 2D tilt only so the text stays sharp, in place on arrival; the film on a seatback screen beside an identical switched-off seat (desktop). No route map. Rejected: window, pillow, reading-light and departure-board framings.

### Shelved (off the page since 9 December 2026; components kept)

- **European favourites**: `sports-bar-scene.tsx`, a flat bar wall (no side walls) with the Budapest film on a projector screen and the other films filling the wall as TVs and frames (`row()` sizes each row to its width); wall films loop from small silent copies in `public/videos/lifestyle/loops/` and only the main screen has a Watch button. `europe-scene.tsx` is the older photo-wall version.
- **Japan**: `japan-scene.tsx`, Shibuya Crossing at dusk after the author's reference; the city is static SVG from `shibuya-city.ts`, served from `/lifestyle/shibuya/{dusk,night}-{wide,tall}.svg`; the film plays on the rounded tower's portrait screen and the four photos sit 2 × 2 on QFRONT's landscape screen. `platform-scene.tsx` is a station-platform prototype.
- **At the forge** (`forge-scene.tsx`) and the closing **camera roll** (`camera-roll.tsx`, `polaroid-string.tsx`).
- Unused earlier objects still on disk: `cabin-window.tsx`, `trail-phone.tsx`, `camino-marker.tsx`, `noren.tsx`, `kakejiku.tsx`, `ema-rack.tsx`.
