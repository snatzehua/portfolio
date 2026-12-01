// Refresh the inputs used by the second-generation project covers (30 November 2026).
//
// Reads named files from sibling source checkouts (default: the directory that
// contains this repository), merges small derived data into snapshot.json and
// writes cropped/copied source images into public/images/projects/banner-sources/.
// It runs no models and makes no network requests. Run it only when deliberately
// refreshing cover evidence, then review the snapshot and banner-sources diff:
//
//   node scripts/project-cover-data/capture-cover-sources.mjs [sourcesRoot]
//
// Each derived value is described in scripts/project-cover-data/README.md.
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import readline from 'node:readline';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const sources = path.resolve(process.argv[2] ?? path.join(root, '..'));
const snapshotPath = path.join(root, 'scripts/project-cover-data/snapshot.json');
const bannerSources = path.join(root, 'public/images/projects/banner-sources');
const snapshot = JSON.parse(await fs.readFile(snapshotPath, 'utf8'));
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const src = relative => path.join(sources, relative);
async function read(relative, encoding) {
  const bytes = await fs.readFile(src(relative));
  snapshot.sourceSha256[relative] = sha(bytes);
  return encoding ? bytes.toString(encoding) : bytes;
}

// Minimal RFC 4180 CSV parser (quoted fields, doubled quotes, embedded newlines).
function parseCsv(text) {
  const rows = []; let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else field += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(field); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// HMM POS tagger: the complete smoothed transition table (26 from-tags incl. start "*", 26 to-tags incl. STOP).
{
  const rows = (await read('pos-tagger/project_files/trans_probs.txt', 'utf8')).trim().split('\n').map(l => l.split('\t'));
  const from = ['*', ...[...new Set(rows.map(r => r[0]))].filter(t => t !== '*').sort()];
  const to = [...[...new Set(rows.map(r => r[1]))].filter(t => t !== 'STOP').sort(), 'STOP'];
  const p = new Map(rows.map(([a, b, v]) => [`${a}\t${b}`, Number(v)]));
  snapshot.posFull = { source: 'pos-tagger/project_files/trans_probs.txt', from, to, matrix: from.map(a => to.map(b => p.get(`${a}\t${b}`) ?? 0)) };
}

// GDELT: daily GKG average tone, 2015-02-19 to 2025-07-29 (the series the study aggregated).
{
  const rows = (await read('c-finance/gkg_aggregate.csv', 'utf8')).trim().split('\n').slice(1).map(l => l.split(','));
  snapshot.gdeltDaily = { source: 'c-finance/gkg_aggregate.csv', evaluationStart: '2021-01-01', days: rows.filter(r => Number.isFinite(Number(r[1]))).map(r => [r[0], Math.round(Number(r[1]) * 1e4) / 1e4]) };
}

// Bank Account Fraud: fraud_bool for the first N applications of each development month (0–6), in file order.
// Month 7 (the consumed holdout) is excluded. Only labels are retained.
{
  // Bank Account Fraud: velocity_4w histogram per month (all rows), for the drift ridgeline cover.
  const relative = 'bt-4012-project-2026/data/raw/baf/Base.csv';
  const bins = 200, values = new Map();
  const lines = readline.createInterface({ input: createReadStream(src(relative)) });
  let header, iValue, iMonth;
  for await (const lineText of lines) {
    const cells = lineText.split(',');
    if (!header) { header = cells; iValue = header.indexOf('velocity_4w'); iMonth = header.indexOf('month'); continue; }
    const m = Number(cells[iMonth]);
    if (!values.has(m)) values.set(m, []);
    values.get(m).push(Number(cells[iValue]));
  }
  let lo = Infinity, hi = -Infinity;
  for (const list of values.values()) for (const v of list) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const months = [...values.keys()].sort((a, b) => a - b);
  const counts = months.map(m => { const c = new Array(bins).fill(0); for (const v of values.get(m)) c[Math.min(bins - 1, Math.floor((v - lo) / (hi - lo) * bins))]++; return c; });
  const manifest = JSON.parse(await read('bt-4012-project-2026/data/raw/baf/download-manifest.json', 'utf8'));
  delete snapshot.bafSample;
  snapshot.bafVelocity = { source: relative, sourceManifestSha256: sha(JSON.stringify(manifest)), feature: 'velocity_4w', lo, hi, bins, months, rows: months.map(m => values.get(m).length), counts };
}

// Systematic Portfolio: momentum strategy holdings from the seeded synthetic demo (weights, not returns).
{
  const relative = 'systematic-portfolio/runs/demo-monthly/momentum/holdings.csv';
  const rows = (await read(relative, 'utf8')).trim().split('\n').map(l => l.split(','));
  snapshot.systematicHoldings = { source: relative, synthetic: true, columns: rows[0].slice(1), rows: rows.slice(1).map(r => [r[0], ...r.slice(1).map(Number)]) };
}

// Amazon recommendations: star rating and the project's per-user/item sentiment score for every review, in file order.
// No review text is kept. The first 1,500 joined reviews are enough for the star grid.
{
  const reviews = parseCsv(await read('bt4222-project/sample_reviews_user_based.csv', 'utf8'));
  const h = reviews[0], col = name => h.indexOf(name);
  const scores = new Map((await read('bt4222-project/user_item_sentiment.csv', 'utf8')).trim().split('\n').slice(1).map(l => l.split(',')).filter(([, , s]) => s !== '').map(([u, a, s]) => [`${u}|${a}`, Number(s)]));
  const stars = [];
  for (const r of reviews.slice(1)) {
    const key = `${r[col('user_id')]}|${r[col('parent_asin')]}`;
    if (!scores.has(key)) continue;
    stars.push([Number(r[col('rating')]), Math.round(scores.get(key) * 1e3) / 1e3]);
    if (stars.length === 1500) break;
  }
  delete snapshot.amazonReviews;
  snapshot.amazonStars = { source: 'bt4222-project/sample_reviews_user_based.csv (rating) + user_item_sentiment.csv (avg_sentiment, DistilBERT SST-2 P(positive), averaged per user–item)', order: 'file order; reviews without a score skipped', columns: ['rating', 'sentiment'], rows: stars };
}

// JurAI: the ingested California SB-976 text and the California LightRAG entity names.
{
  await fs.writeFile(path.join(bannerSources, 'jurai-usca-sb976.txt'), await read('techjam-2025/backend/rags/naive_rag/input_files/USCA_SB976.txt'));
  const graph = await read('techjam-2025/backend/rags/light_rag/workspaces/USCA/graph_chunk_entity_relation.graphml', 'utf8');
  snapshot.juraiEntities = { source: 'techjam-2025/backend/rags/light_rag/workspaces/USCA/graph_chunk_entity_relation.graphml', names: [...graph.matchAll(/<node id="([^"]*)"/g)].map(m => m[1].replace(/&amp;/g, '&')) };
}

// State of the Strait: identical crops of the co-registered Singapore Sentinel-2 true colour and Sentinel-1 VH samples.
{
  const crop = { left: 1100, top: 820, width: 1680, height: 630 };
  for (const [name, out] of [['s2_true_colour.png', 'strait-singapore-s2-true-colour.webp'], ['s1_grd_vh.png', 'strait-singapore-s1-vh.webp']]) {
    const bytes = await read(`state-of-the-strait/samples/singapore/${name}`);
    await sharp(bytes).extract(crop).webp({ quality: 94 }).toFile(path.join(bannerSources, out));
  }
  snapshot.straitCrop = { source: 'state-of-the-strait/samples/singapore/{s2_true_colour,s1_grd_vh}.png', crop, sentinel2: 'true colour', sentinel1: 'GRD VH, 22 Oct 2026 22:47 UTC (23 Oct 06:47 SGT), Sentinel-1D descending' };
}

// Room: the project's own logo.
await fs.writeFile(path.join(bannerSources, 'room-logo.png'), await read('room/packages/web/public/logo.png'));

snapshot.capturedCoverSources = '2026-11-30';
await fs.writeFile(snapshotPath, JSON.stringify(snapshot) + '\n');
console.log('Updated snapshot.json and banner-sources from', sources);
