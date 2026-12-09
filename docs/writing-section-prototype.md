# Writing preview

The Writing name and real published section are adopted. Remaining experiments live in `src/components/portfolio/writing-prototype.tsx` and are not registered posts.

With the development server running:

- `/writing?preview=writing` shows possible posts above the real archive.
- Add `&post=voice` for a two-paragraph sample about getting an LLM to sound like the author.
- Add `&post=delegation` for an outline about choices/responsibility when delegating implementation.
- Add `&post=crop-update` for an outline using the current crop outcome and linking its research account.

The route checks `NODE_ENV === "development"`; production ignores this preview branch. Unknown sample IDs show the index.

`HomeWritingPrototype` remains in source but is not mounted. `/?preview=writing#writing` therefore shows the ordinary homepage, despite the prototype's surviving “Homepage concept” link.

Awaiting author review: experimental index/reader layout, sample voice prose, actual delegation argument/examples and a dated crop update. Do not treat sample titles, opinions or excerpts as approved publication.

The preview's “two puzzle posts” notice and blanket Puzzle labels are stale: it maps all four currently registered articles. Correct those if reviving the experiment. Keep real article URLs and the typed-content renderer; no CMS migration or speculative metadata/filter system is needed.
