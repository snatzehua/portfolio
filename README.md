# Portfolio

Next.js 15, React 19 and TypeScript; typed content, shared article rendering and a warm off-white/green visual system.

```sh
npm install
npm run dev
```

Development uses `http://127.0.0.1:3100`; reuse an existing server. Routes: `/`, `/projects`, `/writing`, `/experience`, `/lifestyle`, plus project/article detail pages.

Edit projects and writing in `src/content/{projects,writing}/` and register entries in their indexes. Collections live in `project-collections.ts`; Background in `components/tab-viewer/entries/`; Lifestyle in `components/lifestyle-journeys/`. Preserve source qualifications, author-input gaps and stable section IDs.

There are 16 projects; six expose full write-ups through `project-writeups.ts`, while other drafts remain in source. `/edit` provides project editing/previews and revision-safe saves with ignored backups; it and its APIs are development-only. Writing experiments remain at `/writing?preview=writing`.

Generated covers are 1600 × 600; the full 8:3 composition is used across the site. Follow the guides before regenerating.

```sh
npm run validate
npm run test:hooks
npm run build
```

Stop development before building: both write `.next`. Validation covers types, content/covers, public links and editor behaviour; visually check affected layouts/interactions. Installation configures Git hooks; `npm run prepare` reinstalls them. Pre-commit validates staged snapshots; pre-push validates outgoing tips.

Documentation:

- [Evidence and limits](docs/writeup-source-audit-2026-11-19.md)
- [Project source inventory](docs/local-project-inventory.md)
- [Case-study structure](docs/project-case-study-template.md)
- [Cover designs](docs/project-cover-designs.md)
- [Cover generation](docs/project-banner-guide.md)
- [Writing preview](docs/writing-section-prototype.md)
- [Drawn objects and Lifestyle](docs/drawn-object-design.md)
