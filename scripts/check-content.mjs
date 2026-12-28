import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { checkProjectCovers } from './check-project-covers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = new Map();
// Content modules are local TypeScript data; evaluate their CommonJS output without a second build.
function loadContent(filename) {
  const full = path.resolve(root, filename);
  if (cache.has(full)) return cache.get(full);
  const source = fs.readFileSync(full, 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  const module = { exports: {} };
  cache.set(full, module.exports);
  const localRequire = (specifier) => {
    assert(specifier.startsWith('.'), 'Content must use local imports');
    const target = path.resolve(path.dirname(full), specifier);
    return loadContent(fs.existsSync(`${target}.ts`) ? `${target}.ts` : path.join(target, 'index.ts'));
  };
  new Function('require', 'module', 'exports', outputText)(localRequire, module, module.exports);
  return module.exports;
}
const { projects } = loadContent('src/content/projects/index.ts');
const { writingEntries } = loadContent('src/content/writing/index.ts');
const { media } = loadContent('src/content/media.ts');
const { projectStatuses, bookshelfTypes, bookshelfCategories } = loadContent('src/content/types.ts');
const { bookshelfEntries } = loadContent('src/content/bookshelf.ts');
const { isYearOnlyProjectPeriod } = loadContent('src/content/project-dates.ts');
const { fullProjectWriteupSlugs, visibleProjectSections } = loadContent('src/content/project-writeups.ts');
const { projectCollections, selectedProjectSlugs } = loadContent('src/content/project-collections.ts');
const { projectAwards } = loadContent('src/content/project-awards.ts');
const { experienceEntries } = loadContent('src/components/tab-viewer/entries/experience-entries.ts');
const { educationEntries } = loadContent('src/components/tab-viewer/entries/education-entries.ts');
assert(writingEntries.filter(entry => entry.pinned).length <= 1, 'Only one Writing entry may be pinned on the homepage');
// /writing's Extras rows show each puzzle's first image faded behind it, so every puzzle needs one.
for (const entry of writingEntries.filter(entry => entry.tags.includes('Puzzles'))) assert(entry.sections.some(section => section.blocks.some(block => block.type === 'image')), `Puzzle needs an image for its Extras row: ${entry.slug}`);
assert(writingEntries.every(entry => entry.pinned === undefined || typeof entry.pinned === 'boolean'), 'Writing pinned metadata must be boolean');
for (const [kind, entries] of [['experience', experienceEntries], ['education', educationEntries]]) {
  for (const entry of entries) {
    assert(entry.title?.trim() && entry.subtitle?.trim(), `Missing ${kind} title or organisation`);
    assert(entry.image?.startsWith('/images/') && fs.existsSync(path.join(root, 'public', entry.image)), `Missing ${kind} logo: ${entry.image}`);
    assert(Number.isInteger(entry.startYear) && entry.startYear >= 1900, `Invalid ${kind} start year: ${entry.title}`);
    assert(entry.endYear === 'Present' || Number.isInteger(entry.endYear) && entry.endYear >= entry.startYear, `Invalid ${kind} end year: ${entry.title}`);
    assert(entry.details.length && entry.details.every(detail => detail.trim()), `Missing ${kind} details: ${entry.title}`);
    if (entry.isCurrent) assert(entry.endYear === 'Present', `Current ${kind} entry must end at Present: ${entry.title}`);
  }
  console.log(`${kind}: ${entries.length} entries; titles, dates, details and logos checked.`);
}
const projectSlugs = new Set(projects.map(project => project.slug));
assert(new Set(fullProjectWriteupSlugs).size === fullProjectWriteupSlugs.length && fullProjectWriteupSlugs.every(slug => projectSlugs.has(slug)), 'Published writeups must name unique registered projects');
const collectionSlugs = projectCollections.flatMap(group => group.slugs);
assert(collectionSlugs.length === new Set(collectionSlugs).size, 'A project belongs to more than one collection');
assert(collectionSlugs.length === projects.length && collectionSlugs.every(slug => projectSlugs.has(slug)), 'Collections must cover every project exactly once');
for (const [slug, award] of Object.entries(projectAwards)) {
  assert(projectSlugs.has(slug), `Award for an unregistered project: ${slug}`);
  assert([1, 2, 3].includes(award.place) && typeof award.event === 'string' && award.event.trim(), `Invalid award: ${slug}`);
}
assert(selectedProjectSlugs.length === new Set(selectedProjectSlugs).size && selectedProjectSlugs.every(slug => projectSlugs.has(slug)), 'Invalid selected project slugs');
for (const [kind, entries] of [['projects', projects], ['writing', writingEntries]]) {
  const slugs = new Set();
  for (const entry of entries) {
    assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug), `Invalid ${kind} slug`);
    assert(!slugs.has(entry.slug), `Duplicate ${kind} slug: ${entry.slug}`);
    slugs.add(entry.slug);
    assert(/^\d{4}-\d{2}(?:-\d{2})?$/.test(entry.publishedAt), `Invalid date: ${entry.slug}`);
    const completeDate = entry.publishedAt.length === 7 ? `${entry.publishedAt}-01` : entry.publishedAt;
    const parsedDate = new Date(`${completeDate}T00:00:00Z`);
    assert(!Number.isNaN(parsedDate.valueOf()) && parsedDate.toISOString().startsWith(completeDate), `Invalid calendar date: ${entry.slug}`);
    assert(entry.title && entry.summary && entry.sections.length, `Missing content: ${entry.slug}`);
    if (kind === 'projects') {
      assert(isYearOnlyProjectPeriod(entry.period), `Project period must be year-only (YYYY or YYYY–YYYY): ${entry.slug}/${entry.period}`);
      if (fullProjectWriteupSlugs.includes(entry.slug)) assert.deepEqual(visibleProjectSections(entry), entry.sections, `Full writeup changed: ${entry.slug}`);
      else assert(visibleProjectSections(entry).length === 1 && visibleProjectSections(entry)[0].id === 'writeup-in-progress', `Missing WIP placeholder: ${entry.slug}`);
      assert(entry.cover && entry.coverAlt?.trim(), `Missing project banner or description: ${entry.slug}`);
      assert(projectStatuses.includes(entry.status), `Invalid project status: ${entry.slug}/${entry.status}`);
    }
    const ids = new Set();
    for (const section of entry.sections) {
      assert(/^[a-z0-9-]+$/.test(section.id) && !ids.has(section.id), `Invalid/duplicate section: ${entry.slug}/${section.id}`);
      ids.add(section.id);
      assert(section.title && section.blocks.length, `Empty section: ${entry.slug}/${section.id}`);
      if (section.navTitle !== undefined) assert(section.navTitle.trim() && section.navTitle.length <= 40, `Invalid short navigation label: ${entry.slug}/${section.id}`);
      for (const block of section.blocks) {
        if (block.type === 'diagram') {
          assert(block.title?.trim() && block.caption?.trim(), `Missing diagram context: ${entry.slug}/${section.id}`);
          assert(Array.isArray(block.steps) && block.steps.length >= 2 && block.steps.length <= 4, `Invalid diagram steps: ${entry.slug}/${section.id}`);
          for (const step of block.steps) assert(step.label?.trim() && step.detail?.trim(), `Empty diagram step: ${entry.slug}/${section.id}`);
          continue;
        }
        if (block.type !== 'image') { assert(block.content.trim(), `Empty content in ${entry.slug}`); continue; }
        assert(block.src.startsWith('/images/') && fs.existsSync(path.join(root, 'public', block.src)), `Missing image: ${block.src}`);
        const size = block.dimensions ?? media[block.src];
        assert(Number.isSafeInteger(size?.width) && size.width > 0 && Number.isSafeInteger(size?.height) && size.height > 0, `Missing image dimensions: ${block.src}`);
      }
    }
    for (const image of [entry.cover, entry.banner].filter(Boolean)) {
      assert(fs.existsSync(path.join(root, 'public', image)), `Missing cover: ${image}`);
    }
  }
  assert(entries.every((entry, i) => i === 0 || entry.publishedAt <= entries[i - 1].publishedAt), `${kind} must be newest first`);
  console.log(`${kind}: ${entries.length} entries; slugs, dates, sections, and images checked.`);
}
assert(Array.isArray(bookshelfEntries), 'Bookshelf entries must be an array');
const bookshelfUrls = new Set();
for (const entry of bookshelfEntries) {
  const label = entry?.title || entry?.url || JSON.stringify(entry);
  for (const field of ['title', 'url', 'source', 'type', 'category', 'addedAt']) assert(typeof entry[field] === 'string' && entry[field].trim(), `Bookshelf entry missing ${field}: ${label}`);
  assert.deepEqual(Object.keys(entry).filter(key => !['title', 'url', 'source', 'type', 'category', 'addedAt', 'highlight', 'spine'].includes(key)), [], `Unknown Bookshelf field: ${label}`);
  assert(!('highlight' in entry) || entry.highlight === true, `Bookshelf highlight must be true when present: ${label}`);
  assert(!('spine' in entry) || (typeof entry.spine === 'string' && entry.spine.trim() && entry.spine.length <= 60), `Bookshelf spine must be a short title of at most 60 characters: ${label}`);
  let url;
  try { url = new URL(entry.url); } catch { assert.fail(`Invalid Bookshelf URL: ${entry.url}`); }
  assert(url.protocol === 'https:' && url.hostname, `Bookshelf URL must be external https: ${entry.url}`);
  assert(!bookshelfUrls.has(url.href), `Duplicate Bookshelf URL: ${entry.url}`);
  bookshelfUrls.add(url.href);
  assert(bookshelfTypes.includes(entry.type), `Invalid Bookshelf type: ${label}/${entry.type}`);
  assert(bookshelfCategories.includes(entry.category), `Invalid Bookshelf category: ${label}/${entry.category}`);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(entry.addedAt) && !Number.isNaN(Date.parse(`${entry.addedAt}T00:00:00Z`)) && new Date(`${entry.addedAt}T00:00:00Z`).toISOString().startsWith(entry.addedAt), `Bookshelf addedAt must be a valid YYYY-MM-DD date: ${label}/${entry.addedAt}`);
}
assert(bookshelfEntries.every((entry, i) => i === 0 || entry.addedAt <= bookshelfEntries[i - 1].addedAt), 'Bookshelf must be newest first');
const bookshelfHighlightCount = bookshelfEntries.filter(entry => entry.highlight).length;
assert(bookshelfHighlightCount <= 12, `At most 12 Bookshelf highlights fit the homepage shelf (found ${bookshelfHighlightCount})`);
console.log(`bookshelf: ${bookshelfEntries.length} entries (${bookshelfHighlightCount} highlights); fields, https URLs, types, categories, dates and duplicates checked.`);
console.log(`Project periods: ${projects.length}/${projects.length} year-only; ${fullProjectWriteupSlugs.length} full writeups and ${projects.length - fullProjectWriteupSlugs.length} preserved drafts shown as WIP.`);
await checkProjectCovers(projects.map(project => project.cover));

const { codeforcesStats, codeforcesRanks, leetcodeStats, kattisStats } = loadContent('src/content/coding-stats.ts');
const isCount = value => Number.isInteger(value) && value > 0;
const isDay = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
for (const [name, stats] of Object.entries({ codeforcesStats, leetcodeStats, kattisStats })) {
  assert(stats.url.startsWith('https://'), `${name} url must be https`);
  assert(isDay(stats.asOf), `${name} asOf must be a valid YYYY-MM-DD date: ${stats.asOf}`);
}
assert(isCount(codeforcesStats.rating) && isCount(codeforcesStats.maxRating) && codeforcesStats.maxRating >= codeforcesStats.rating, 'Codeforces ratings must be whole numbers, with maxRating at least rating');
assert(codeforcesRanks.includes(codeforcesStats.rank), `Codeforces rank must be one of Codeforces' titles: ${codeforcesStats.rank}`);
const { CODEFORCES_RANKS } = await import('./refresh-coding-stats.mjs');
assert(JSON.stringify(CODEFORCES_RANKS) === JSON.stringify(codeforcesRanks), 'The Codeforces rank lists in coding-stats.ts and refresh-coding-stats.mjs must match');
assert(['easy', 'medium', 'hard'].every(level => Number.isInteger(leetcodeStats.solved[level]) && leetcodeStats.solved[level] >= 0), 'LeetCode needs whole numbers solved for easy, medium and hard');
assert(Number.isFinite(kattisStats.score) && kattisStats.score > 0, 'Kattis score must be a positive number');
console.log(`coding stats: Codeforces ${codeforcesStats.rating} ${codeforcesStats.rank} (${codeforcesStats.asOf}), LeetCode ${Object.values(leetcodeStats.solved).join('/')} (${leetcodeStats.asOf}), Kattis ${kattisStats.score} (${kattisStats.asOf}) checked.`);
