import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { bannerHeight, bannerSpec } from './lib/banner-layout.mjs';

// Project covers. The design language and a catalogue of every treatment live in
// docs/project-cover-designs.md; read it before adding or changing a recipe.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// COVER_OUTPUT lets a draft copy of this script render elsewhere without touching the committed covers or manifest.
const output = process.env.COVER_OUTPUT ? path.resolve(process.env.COVER_OUTPUT) : path.join(root, 'public/images/projects/banners');
const snapshotPath = path.join(root, 'scripts/project-cover-data/snapshot.json');
const data = JSON.parse(await fs.readFile(snapshotPath, 'utf8'));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const W = bannerSpec.width, H = bannerSpec.height;

// Site tokens (src/components/portfolio/styles.css) plus two supporting neutrals.
const site = { bg: '#F7F5EF', ink: '#272B28', green: '#244F3E', clay: '#B5653F', sand: '#EDEAE0', dot: '#C9C6BB' };
// Rendering uses the fonts librsvg resolves on the build machine; Futura is required for
// the GDELT lettering and Calendar poster (other display faces silently fall back to Helvetica).
const fonts = {
  sans: 'Arial,Helvetica,sans-serif',
  mono: 'Menlo,DejaVu Sans Mono,monospace',
  serif: 'Georgia,Times New Roman,serif',
  display: 'Futura,Avenir Next,Arial,sans-serif',
  typewriter: 'Courier New,Courier,monospace',
  notebook: 'Palatino,Georgia,serif',
};
const text = (x, y, value, size = 40, color = site.ink, weight = 400, anchor = 'start', { family = fonts.sans, tracking = 0, italic = false, extra = '' } = {}) => `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" font-family="${family}" letter-spacing="${tracking}" font-style="${italic ? 'italic' : 'normal'}" xml:space="preserve" ${extra}>${escape(value)}</text>`;
const type = (family, options = {}) => (x, y, value, size = 40, color = site.ink, weight = 400, anchor = 'start') => text(x, y, value, size, color, weight, anchor, { family, ...options });
const fieldLabel = type(fonts.mono, { tracking: 1.8 });
const serif = type(fonts.serif);
const line = (x1, y1, x2, y2, stroke, width = 2, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const circle = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const rect = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${rx}" ${extra}/>`;
const svg = (body, background = site.bg, defs = '') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${rect(0, 0, W, H, background)}${body}</svg>`);
// Transparent full-banner layer for compositing.
const layer = (body, defs = '') => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${defs}</defs>${body}</svg>`);
const canvas = (background = site.bg) => sharp({ create: { width: W, height: H, channels: 4, background } });
const rgb = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const imageSources = {};
async function source(relative) {
  const bytes = await fs.readFile(path.join(root, relative));
  imageSources[relative] = hash(bytes);
  return bytes;
}
// Composite entry for an overlay placed at (left, top), cropped to the visible banner window
// (Sharp rejects overlays larger than the base, so bleeding images must be clipped first).
async function placed(bytes, left, top) {
  const { width, height } = await sharp(bytes).metadata();
  const x0 = Math.max(0, -left), y0 = Math.max(0, -top), x1 = Math.min(width, W - left), y1 = Math.min(height, H - top);
  return { input: await sharp(bytes).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).png().toBuffer(), left: left + x0, top: top + y0 };
}
const image = (x, y, w, h, bytes, mime = 'image/webp', extra = '') => `<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="data:${mime};base64,${bytes.toString('base64')}" ${extra}/>`;

// White-on-transparent lettering mask in Futura Bold, uniformly scaled to fit inside the padded banner.
async function wordMask(word, { pad = 30, spacing = 20 } = {}) {
  const big = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="9000" height="1400"><text x="40" y="1200" font-family="${fonts.display}" font-weight="bold" font-size="1300" letter-spacing="${spacing}" fill="#fff">${escape(word)}</text></svg>`);
  const glyphs = await sharp(big).trim().png().toBuffer();
  const fitted = await sharp(glyphs).resize(W - 2 * pad, H - 2 * pad, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return canvas({ r: 0, g: 0, b: 0, alpha: 0 }).composite([{ input: fitted, left: pad, top: pad }]).png().toBuffer();
}

const images = [];
const artDirection = {
  careersphere: 'Identity: original globe and wordmark, uniformly scaled and aligned on a shared horizontal centreline as one centred lockup inside the card crop, on black.',
  'crop-yield-research': 'White research plate, green serif title and the complete saved French pilot-region map in its original proportions.',
  'bitcoin-fraud-graph': 'Full-bleed data graph on blue slate: saved layout scaled uniformly past the edges, off-white licit and clay illicit nodes, no text.',
  'hmm-pos-tagger': 'Matrix mosaic lettering: HMM picked out in deep green at the centre of the transition-table squares, the table wrapping to both edges, every cell still shaded by its probability.',
  'gdelt-sentiment': 'Lettering made of data: TONE in Futura Bold cut from the daily tone barcode, centred within the card-safe area, faint barcode outside filling the full banner.',
  'state-of-the-strait': 'Photographic split: optical and radar views of one scene meeting at a diagonal seam, no text.',
  jurai: 'Annotated document: a statute from the legislation store set in Courier, with terms from the past-verdict knowledge graph highlighted in green.',
  'bank-account-fraud': 'Drift ridgeline: one off-white ridge per month of velocity_4w on deep green, peaks walking right to left, no text.',
  'amazon-recommendation': 'Lettering made of data: AMZN centred within the card-safe area, picked out of an edge-to-edge grid of real review star ratings, stars inked by model sentiment.',
  'openclaw-network-mapping': 'Obsidian: faceted blue-black volcanic glass with glowing vertices joined by fine green threads (illustrative).',
  stashpa: 'Generative stack: a fanned pile of blank index cards with one saved card in green.',
  'autonomous-robot': 'Photo and table diptych: the original photograph at native resolution beside the six colour-calibration runs, channel-tinted columns and value-coloured numbers.',
  'please-help-me': 'Deadline streams (illustrative): seeded task ribbons split into session strands and narrow toward their deadlines on sand.',
  room: 'Glass rooms (illustrative): two translucent isometric rooms overlapping on a lit shared floor, with a small lowercase room. wordmark.',
  travlah: 'Original wordmark: the Travlah! logo, enlarged 2x with a re-sharpened edge, centred on sand.',
  'protocol-emulator-asic': 'Die plan (illustrative): an 8×4 tile macro drawn in fine off-white lines on charcoal, its 24 digital pins on three sides and clock and reset on top, with square-wave traces in clay running out to both edges.',
  'optiver-quantfocus-2027': 'Tick data (illustrative): a generated two-sided quote as stepped bid (green) and ask (clay) lines with the spread shaded between them, clock ticks along the foot, on sand.',
  'hack4good-marketplace': 'Reinstated identity: the original cart icon stacked above the Futura wordmark on teal, two fanned vouchers bleeding right and a third bleeding bottom left; card-safe inside x 360–1240.',
};
async function write(slug, input, alt, basis) {
  if (![slug, alt, basis, artDirection[slug]].every(value => typeof value === 'string' && value.trim())) throw new Error(`Missing banner description, basis, or art direction: ${slug}`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || images.some(image => image.slug === slug)) throw new Error(`Invalid or duplicate banner slug: ${slug}`);
  const metadata = await sharp(input).metadata();
  if (metadata.width !== bannerSpec.width || metadata.height !== bannerHeight(slug)) throw new Error(`Compose ${slug} at ${bannerSpec.width}×${bannerHeight(slug)} before exporting`);
  const buffer = await sharp(input).webp({ quality: bannerSpec.quality, effort: bannerSpec.effort }).toBuffer();
  await fs.writeFile(path.join(output, `${slug}.webp`), buffer);
  images.push({ slug, src: `/images/projects/banners/${slug}.webp`, width: bannerSpec.width, height: metadata.height, bytes: buffer.length, sha256: hash(buffer), alt, basis, artDirection: artDirection[slug] });
}
await fs.mkdir(output, { recursive: true });
// Remove covers from earlier generations that no recipe produces any more.
for (const file of await fs.readdir(output)) if (file.endsWith('.webp') && !(file.slice(0, -5) in artDirection)) await fs.rm(path.join(output, file));

// ---------------------------------------------------------------------------
// Retained first-generation covers (approved, unchanged).

// Recompose the original branding without altering either original mark. Both marks scale
// uniformly and share the horizontal centreline; the lockup spans exactly the 1.6:1 card safe
// area (x 360–1240), so the centre-cropped card and the full 8:3 banner show it whole.
{
  const original = (await source('public/images/projects/careersphere-cover.svg')).toString();
  const globe = original.match(/<g[^>]*>([\s\S]*?)<\/g>/)[1];
  const wordmark = await sharp(Buffer.from(original.match(/base64,([^"]+)/)[1], 'base64')).trim().png().toBuffer();
  const { width: markW, height: markH } = await sharp(wordmark).metadata();
  // The globe's visible disc is 46 of its 64 icon units; match its diameter to the wordmark height.
  const safe = { left: 360, width: 880 }, cy = H / 2;
  const scale = safe.width / (46 * (1.3 + markW / markH));
  const disc = 46 * scale, gap = 0.3 * disc, wordW = disc * markW / markH;
  const body = `<g transform="translate(${safe.left + disc / 2 - 32 * scale} ${cy - 32 * scale}) scale(${scale})">${globe}</g>`
    + image(safe.left + disc + gap, cy - disc / 2, wordW, disc, wordmark, 'image/png');
  await write('careersphere', svg(body, '#111111'),
    'CareerSphere’s original globe icon and wordmark side by side on a shared centreline, centred on a full black banner.',
    'Original CareerSphere wordmark and favicon, retained in careersphere-cover.svg; both uniformly scaled (no recolouring or distortion) and recomposed as one centred lockup within the 1.6:1 card crop; the black ground beyond it is part of the original branding.');
}

// Crop yield research: saved study geography, not a yield or crop-health result.
{
  const regions = await source('public/images/projects/crop-yield-regions.png');
  const body = serif(90, 245, 'Satellite crop', 84, site.green)
    + serif(90, 345, 'forecasting', 96, site.green)
    + fieldLabel(95, 475, 'FRANCE / MAIZE PILOT', 30, '#817151')
    + image(960, 20, 550 * 1078 / 1098, 550, regions, 'image/png');
  await write('crop-yield-research', svg(body, '#ffffff'),
    'Satellite crop forecasting title beside the saved map of five French maize pilot regions; study geography, not a forecast or crop-health result.',
    'crop-yield-research/maize/outputs/selected_pilot_regions.png, saved map copied without alteration; GISCO boundaries and Agreste departmental aggregates. Complete map retained at uniform scale; no model outputs inferred.');
}

// ---------------------------------------------------------------------------
// Second-generation covers, 30 November 2026. Each uses the project's own material
// (saved data, source text, original images) and carries no title: the card supplies it.

// Full-bleed data graph. Saved spring layout (seed 4), uniform scale, centred on the node centroid.
{
  const { nodes, edges } = data.bitcoin;
  const scale = 760, cx = nodes.reduce((s, n) => s + n.x, 0) / nodes.length, cy = nodes.reduce((s, n) => s + n.y, 0) / nodes.length;
  const P = nodes.map(n => [(W / 2 + (n.x - cx) * scale).toFixed(1), (H / 2 + (n.y - cy) * scale).toFixed(1)]);
  // Blue-slate ground (author's choice over deep green and midnight, 30 November 2026): licit off-white, illicit light clay,
  // unlabelled slate grey (the ground mixed 40% toward off-white).
  const ground = '#2C3440';
  let body = edges.map(([a, b]) => line(...P[a], ...P[b], site.bg, 1.4, 'stroke-opacity=".2"')).join('');
  const style = { unknown: [mix(ground, site.bg, 0.4), 3.2], licit: [site.bg, 5.5], illicit: ['#E09A6E', 7.5] };
  for (const kind of ['unknown', 'licit', 'illicit']) nodes.forEach((n, i) => { if (n.kind === kind) body += circle(...P[i], style[kind][1], style[kind][0]); });
  await write('bitcoin-fraud-graph', svg(body, ground),
    'Anonymised Bitcoin transaction graph at time step 28 filling a blue-slate banner: licit transactions in off-white, illicit in orange-gold clay, unlabelled in slate grey. Data structure, not model predictions.',
    'Snapshot of competition train.parquet labels and txs_edgelist.csv (1,653 nodes), saved spring layout seed 4. Uniform scale 760 px per layout unit about the node centroid; outer branches are cropped by the banner edge. Raw transaction identifiers omitted.');
}

// Matrix mosaic. Full 26×26 table at a 36 px square cell, centred on the banner; the seventeen rows with the highest
// single transition, in table order. Columns wrap, so the table repeats into both outer edges and fills the 8:3 frame,
// while HMM sits inside the centre 880 px (x 368–1232) and survives the 1.6:1 card crop.
{
  const { from, to, matrix } = data.posFull;
  const c = 36, rows = Math.ceil(H / c), n = to.length, max = Math.max(...matrix.flat());
  const keep = from.map((_, i) => [i, Math.max(...matrix[i])]).sort((a, b) => b[1] - a[1]).slice(0, rows).map(r => r[0]).sort((a, b) => a - b);
  const x0 = (W - n * c) / 2, y0 = (H - rows * c) / 2, side = Math.ceil(x0 / c);
  // "HMM" as a 2-cell-stroke pixel mask on the centre copy of the table (author's request, 30 November 2026).
  // Every cell keeps its own probability shade; cells inside the letters sit on a deep-green floor, cells outside stay faint.
  const glyph = {
    H: ['XX..XX', 'XX..XX', 'XX..XX', 'XXXXXX', 'XXXXXX', 'XX..XX', 'XX..XX', 'XX..XX'],
    M: ['XX....XX', 'XXX..XXX', 'XXXXXXXX', 'XX.XX.XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX'],
  };
  const lit = new Set();
  let gx = 1;
  for (const ch of 'HMM') { glyph[ch].forEach((row, y) => [...row].forEach((v, x) => { if (v === 'X') lit.add(`${y + 4},${gx + x}`); })); gx += glyph[ch][0].length + 1; }
  const gap = 3, size = c - 2 * gap;
  let body = '';
  for (let k = -side; x0 + k * c < W; k++) keep.forEach((r, i) => {
    const t = Math.sqrt(matrix[r][((k % n) + n) % n] / max);
    const fill = lit.has(`${i},${k}`) ? mix('#5E8A73', '#123227', t) : mix(site.bg, '#B9C9BE', t);
    body += rect((x0 + k * c + gap).toFixed(1), (y0 + i * c + gap).toFixed(1), size, size, fill, 2);
  });
  await write('hmm-pos-tagger', svg(body),
    'The letters HMM spelled in deep green squares at the centre of a mosaic of the tagger’s tag-transition probabilities that runs to both edges; every square is shaded by its saved probability, darker for likelier transitions.',
    `pos-tagger/project_files/trans_probs.txt, complete table in snapshot posFull. Rows kept: ${keep.map(i => from[i]).join(' ')}. All 26 columns centred at 36 px per cell; columns wrap, so the outer edges repeat the same table (to-tags ${to.slice(-side).join(' ')} on the left, ${to.slice(0, side).join(' ')} on the right) and the top and bottom rows are cut by the frame. Square-root colour scale from 0 to the table maximum (${max.toFixed(3)}) in both ranges: cells inside the HMM pixel mask run mid to deep green, cells outside off-white to pale green. The letters are a typographic overlay on the centre copy, not a pattern in the data; saved probabilities, not accuracy.`);
}

// Lettering made of data. Daily tone, one strip per year; green above the series median, clay below.
// The word sits inside the card-safe area (x 360–1240) so the 1.6:1 card crop keeps every letter; the faint barcode fills the rest.
{
  const days = data.gdeltDaily.days.map(([d, tone]) => ({ date: new Date(`${d}T00:00:00Z`), tone }));
  const sorted = days.map(d => d.tone).sort((a, b) => a - b), q = p => sorted[Math.floor(p * (sorted.length - 1))];
  const med = q(0.5), lo = q(0.02), hi = q(0.98);
  const toneColour = v => v >= med ? mix(site.bg, site.green, ((v - med) / (hi - med)) ** 0.8) : mix(site.bg, site.clay, ((med - v) / (med - lo)) ** 0.8);
  const years = [...new Set(days.map(d => d.date.getUTCFullYear()))], gap = 10, sh = (H - gap * (years.length + 1)) / years.length, dw = W / 366;
  let bars = '';
  for (const d of days) { const y = d.date.getUTCFullYear(), doy = (d.date - Date.UTC(y, 0, 1)) / 864e5; bars += rect((doy * dw).toFixed(2), (gap + years.indexOf(y) * (sh + gap)).toFixed(1), (dw + 0.4).toFixed(2), sh.toFixed(1), toneColour(d.tone)); }
  const barcode = await sharp(svg(bars)).png().toBuffer();
  const faint = await sharp(barcode).composite([{ input: layer(rect(0, 0, W, H, site.bg, 0, 'fill-opacity=".88"')) }]).png().toBuffer();
  const glyphs = async (word, w, h) => sharp(await sharp(await wordMask(word, { pad: 0, spacing: 30 })).trim().png().toBuffer()).resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  // The word is fitted to the safe area at its own proportions (about 880 × 230 px) and centred on the middle year strips.
  const mask = await canvas({ r: 0, g: 0, b: 0, alpha: 0 }).composite([{ input: await glyphs('TONE', 880, 520), left: 360, top: 40 }]).png().toBuffer();
  const inside = await sharp(barcode).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  await write('gdelt-sentiment', await sharp(faint).composite([{ input: inside }]).png().toBuffer(),
    'The word TONE, centred, formed from eleven years of daily GDELT news tone, one strip per year from 2015 to 2025: green days above the median tone, clay below; the same barcode continues faintly across the whole banner outside the letters.',
    `c-finance/gkg_aggregate.csv daily average tone, ${days.length} days, 2015-02-19 to 2025-07-29 (snapshot gdeltDaily). Median ${med.toFixed(3)}; colour saturates at the 2nd/98th percentiles. Gaps are missing dates. Lettering fitted to the card-safe area x 360–1240 at its own proportions; the faint full-width barcode is the same data. Input signal, not a trading result.`);
}

// Photographic split. Identical crops of the co-registered Singapore samples; radar right of the seam.
{
  const optical = await sharp(await source('public/images/projects/banner-sources/strait-singapore-s2-true-colour.webp')).resize(W, H).png().toBuffer();
  const radar = await sharp(await source('public/images/projects/banner-sources/strait-singapore-s1-vh.webp')).resize(W, H).greyscale().linear(1.25, -18).toColourspace('srgb').png().toBuffer();
  const right = await sharp(radar).ensureAlpha().composite([{ input: layer(`<polygon points="${W * 0.58},0 ${W},0 ${W},${H} ${W * 0.42},${H}" fill="#fff"/>`), blend: 'dest-in' }]).png().toBuffer();
  await write('state-of-the-strait', await sharp(optical).composite([{ input: right }, { input: layer(line(W * 0.58, 0, W * 0.42, H, site.bg, 5)) }]).png().toBuffer(),
    'Singapore’s southern anchorages split diagonally: Sentinel-2 optical imagery with haze and cloud on the left, Sentinel-1 radar on the right where anchored ships show as bright points. Contains modified Copernicus Sentinel data (2026).',
    'state-of-the-strait/samples/singapore s2_true_colour.png and s1_grd_vh.png (Sentinel-1D, 23 Oct 2026 06:47 SGT), identical crop x1100 y820 1680×630 stored in banner-sources; radar contrast stretch only. Contains modified Copernicus Sentinel data (2026), processed via Microsoft Planetary Computer.');
}

// Annotated document. SB-976 as ingested; highlights are the California LightRAG entity names found in the text.
{
  const statute = (await source('public/images/projects/banner-sources/jurai-usca-sb976.txt')).toString();
  const excerpt = statute.slice(statute.indexOf('\n27001.') + 1, statute.indexOf('\n27001.') + 6001).replace(/\s+\n/g, '\n');
  // Normalise entity names to their running-text form: drop parentheticals and "regulations", singularise the service phrase.
  const terms = [...new Set(data.juraiEntities.names.map(n => n.replace(/\s*\(.*\)$/, '').replace(/ regulations$/, '').replace('services or applications', 'service or application')))];
  const size = 19, cw = size * 0.6, lh = 31, colChars = 62, gutter = 70, x0 = 70, y0 = 58, perCol = Math.floor((H - y0) / lh) + 1;
  const lines = [];
  for (const para of excerpt.split('\n')) { let current = ''; for (const word of para.split(' ')) { if ((`${current} ${word}`).trim().length > colChars) { lines.push(current); current = word; } else current = current ? `${current} ${word}` : word; } lines.push(current, ''); }
  const shown = lines.slice(0, perCol * 2), starts = []; let stream = '';
  shown.forEach(l => { starts.push(stream.length); stream += `${l} `; });
  const marks = shown.map(() => []), found = new Set();
  for (const term of terms) for (let k = stream.indexOf(term); k >= 0; k = stream.indexOf(term, k + 1)) {
    if (/[A-Za-z0-9]/.test(stream[k - 1] ?? '') || /[A-Za-z0-9]/.test(stream[k + term.length] ?? '')) continue;
    found.add(term);
    shown.forEach((l, i) => { const a = Math.max(k, starts[i]) - starts[i], b = Math.min(k + term.length, starts[i] + l.length) - starts[i]; if (b > a) marks[i].push([a, b]); });
  }
  let body = '';
  shown.forEach((l, i) => {
    const x = x0 + Math.floor(i / perCol) * (colChars * cw + gutter), y = y0 + (i % perCol) * lh;
    for (const [a, b] of marks[i]) body += rect(x + a * cw - 2, y - size + 2, (b - a) * cw + 4, size + 7, site.green, 0, 'fill-opacity=".16"') + line(x + a * cw, y + 6, x + b * cw, y + 6, site.green, 2);
    body += text(x, y, l, size, site.ink, 400, 'start', { family: fonts.typewriter, extra: `fill-opacity="${/^27\d{3}/.test(l) ? 1 : 0.72}"` });
  });
  await write('jurai', svg(body),
    `California SB-976 sections 27001–27002, one of the legislation files JurAI searched, set as a typewritten page with terms that also appear as entities in its knowledge graph of past verdicts highlighted in green (${[...found].join(', ')}).`,
    'techjam-2025/backend/rags/naive_rag/input_files/USCA_SB976.txt (banner-sources/jurai-usca-sb976.txt), a file in the vector-search legislation store; highlight terms are node names from the LightRAG past-verdict graph light_rag/workspaces/USCA/graph_chunk_entity_relation.graphml (snapshot juraiEntities), normalised to running-text form. Source text, not a recorded jury citation or verdict.');
}

// Drift ridgeline. One ridge per month of velocity_4w (applications in the previous four weeks), month 0 at the top.
// The peaks walk right to left as the months pass: the drift the study measured (author's choice, 30 November 2026).
{
  const { lo, hi, bins, months, rows, counts } = data.bafVelocity;
  const share = counts.map((c, i) => c.map(v => v / rows[i]));
  const smooth = share.map(h => h.map((_, k) => { let s = 0, n = 0; for (let d = -3; d <= 3; d++) if (h[k + d] != null) { s += h[k + d] * (4 - Math.abs(d)); n += 4 - Math.abs(d); } return s / n; }));
  const peak = Math.max(...smooth.flat()), amp = 240, gap = 68, last = H - 8, first = last - (months.length - 1) * gap;
  let body = '';
  smooth.forEach((h, i) => {
    const base = first + i * gap;
    const pts = h.map((v, k) => `L${((k / (bins - 1)) * (W + 40) - 20).toFixed(1)},${(base - Math.sqrt(v / peak) * amp).toFixed(1)}`).join(' ');
    body += `<path d="M-20,${base + 4} ${pts} L${W + 20},${base + 4} Z" fill="${site.green}" stroke="${site.bg}" stroke-width="2.2" stroke-linejoin="round"/>`;
  });
  await write('bank-account-fraud', svg(body, site.green),
    'Eight stacked ridgelines in off-white on deep green, one per month of bank account applications, tracing how the number of recent applications shifts: the peaks drift from right to left over the months, ending in a narrow spike in the final month.',
    `bt-4012-project-2026/data/raw/baf/Base.csv, velocity_4w for all ${rows.reduce((s, n) => s + n, 0).toLocaleString('en-GB')} applications; snapshot bafVelocity (${bins} bins over ${lo.toFixed(0)}–${hi.toFixed(0)}, counts per month ${months.join(', ')}). Each ridge is that month's share per bin, smoothed with a 7-bin triangular kernel and drawn on a square-root height scale shared by all months; x is velocity_4w, increasing to the right. Month 0 at the top; month 7 is the study's held-out evaluation month. The study's drift check gives a KS statistic of 0.90 between months 0 and 6. Shows data drift, not model results.`);
}

// Star ratings spelling AMZN. Each review is five stars filled to its rating and inked by the model's sentiment score;
// stars whose centre falls inside the AMZN mask are drawn at full strength, the rest faded (author's request, 30 November 2026).
// 1 December 2026: cards crop covers to 1.6:1, so the word is fitted to the 860 px centre (inside x 370–1230) on a finer,
// centred star grid; the faded grid still runs edge to edge across the full 8:3 banner.
{
  const rows = data.amazonStars.rows;
  const glyphs = await sharp(await wordMask('AMZN', { pad: 0, spacing: 40 })).trim().png().toBuffer();
  const fitted = await sharp(glyphs).resize(860, 560, { fit: 'inside' }).png().toBuffer();
  const { width: mw, height: mh } = await sharp(fitted).metadata();
  const mask = await canvas({ r: 0, g: 0, b: 0, alpha: 0 }).composite([{ input: fitted, left: Math.round((W - mw) / 2), top: Math.round((H - mh) / 2) }]).extractChannel(3).raw().toBuffer();
  const inside = (x, y) => mask[Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))] > 127;
  const r = 7.35, step = 16.8, group = 5 * step, lineH = 19.25;
  // Grid centred on the banner so the card crop sees whole groups symmetrically; rows overhang top and bottom equally.
  const x0 = W / 2 - Math.ceil(W / 2 / group) * group, cols = Math.ceil((W - x0) / group), lines = Math.ceil(H / lineH) + 1, y0 = (H - (lines - 1) * lineH) / 2;
  const strong = s => s >= 0.5 ? mix('#4F7D66', site.green, (s - 0.5) * 2) : mix('#C98A64', site.clay, (0.5 - s) * 2);
  const star = (cx, cy) => Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(' ');
  let body = '', k = 0;
  for (let ln = 0; ln < lines; ln++) for (let c = 0; c < cols; c++) {
    const [rating, s] = rows[k++];
    for (let j = 0; j < 5; j++) {
      const cx = x0 + c * group + j * step + step / 2, cy = y0 + ln * lineH, hit = inside(cx, cy);
      body += j < rating
        ? `<polygon points="${star(cx, cy)}" fill="${hit ? strong(s) : mix(site.bg, strong(s), 0.22)}"/>`
        : `<polygon points="${star(cx, cy)}" fill="none" stroke="${site.ink}" stroke-opacity="${hit ? .85 : .1}" stroke-width="${hit ? 2 : 1.2}"/>`;
    }
  }
  await write('amazon-recommendation', svg(body),
    `The letters AMZN, centred, picked out at full strength in a faded grid of ${k} real Amazon review star ratings that fills the banner; each review's filled stars are coloured by the project's sentiment score, green for likely positive and clay for likely negative, so some five-star reviews appear in clay.`,
    `bt4222-project sample_reviews_user_based.csv (Amazon Reviews 2023 sample; star rating) joined to user_item_sentiment.csv (DistilBERT SST-2 P(positive) on title + text, averaged per user–item); snapshot amazonStars, first ${k} joined reviews in file order. Five-star groups run edge to edge with no gap on a grid centred on the banner (partial groups and rows are clipped at the edges). Stars inside the Futura Bold AMZN mask, fitted to the central 860 × ${mh} px so it survives the 1.6:1 card crop, are full strength (empty stars there get a darker 2 px outline); others are mixed 22% toward the background. The letters are a typographic overlay, not a pattern in the data. Colour is the model's score, not the customer's rating.`);
}

// Obsidian. Illustrative, not data (author's choice, 30 November 2026): faceted volcanic glass, a nod to the Obsidian app,
// with a few glowing vertices joined by fine green threads, like people linked across notes. Seeded and deterministic.
{
  let seed = 23; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const step = 80, nx = Math.ceil(W / step) + 2, ny = Math.ceil(H / step) + 2;
  const V = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V.push([(i - 0.5) * step + (rand() - 0.5) * step * 0.8, (j - 0.5) * step + (rand() - 0.5) * step * 0.8, rand()]);
  const at = (i, j) => V[j * nx + i], light = [0.4, -0.6, 0.7];
  let body = '';
  const facet = (a, b, c) => {
    const u = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * 90], v = [c[0] - a[0], c[1] - a[1], (c[2] - a[2]) * 90];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lum = Math.abs((n[0] * light[0] + n[1] * light[1] + n[2] * light[2]) / (Math.hypot(...n) || 1));
    const base = mix('#14161A', '#3A3F4A', lum ** 2), fill = lum > 0.93 ? mix(base, '#7E8A9A', (lum - 0.93) * 9) : base;
    body += `<polygon points="${[a, b, c].map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="${fill}" stroke="${fill}" stroke-width=".6"/>`;
  };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    if ((i + j) % 2) { facet(a, b, d); facet(a, d, c); } else { facet(a, b, c); facet(b, d, c); }
  }
  const lit = Array.from({ length: 16 }, () => at(1 + Math.floor(rand() * (nx - 3)), 1 + Math.floor(rand() * (ny - 3))));
  lit.forEach((p, k) => lit.map((q, m) => [Math.hypot(p[0] - q[0], p[1] - q[1]), m]).sort((x, y) => x[0] - y[0]).slice(1, 3)
    .forEach(([, m]) => { body += line(p[0].toFixed(1), p[1].toFixed(1), lit[m][0].toFixed(1), lit[m][1].toFixed(1), '#7FC4A0', 1.3, 'stroke-opacity=".55"'); }));
  lit.forEach(p => { body += circle(p[0].toFixed(1), p[1].toFixed(1), 14, '#7FC4A0', 'fill-opacity=".12"') + circle(p[0].toFixed(1), p[1].toFixed(1), 4.2, '#BFE8D0'); });
  await write('openclaw-network-mapping', svg(body, '#111316'),
    'An illustrative cover: a faceted surface of dark blue-black volcanic glass, a nod to Obsidian, with sixteen softly glowing points joined by fine green threads, like people connected across a set of notes.',
    'Illustrative and generated (seed 23); no project data. Jittered-grid triangulation shaded by a fixed light direction, neutral blue-black palette (author preferred it to a green-black variant); each glowing vertex joined to its two nearest glowing neighbours. The project has no repository or saved output to draw from; the image represents the write-up’s idea of connecting people across Obsidian notes.');
}

// Generative stack. Seeded blank cards fanned across the banner; no invented links, messages or summaries.
{
  const rnd = seeded(11), cards = [];
  for (let i = 0; i < 24; i++) cards.push({ x: 40 + i * 64 + (rnd() - 0.5) * 50, y: 300 + (rnd() - 0.5) * 120, r: (rnd() - 0.5) * 30 });
  const saved = 17;
  let body = '';
  cards.forEach((c, i) => {
    const fill = i === saved ? site.green : '#FBFAF6', stroke = i === saved ? site.green : '#D2CEC2';
    body += `<g transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.r.toFixed(1)})">${rect(-150 + 6, -100 + 8, 300, 200, site.ink, 6, 'fill-opacity=".05"')}${rect(-150, -100, 300, 200, fill, 6, `stroke="${stroke}" stroke-width="1.5"`)}${i === saved ? '' : line(-120, -62, -40, -62, '#E2DED3', 3)}</g>`;
  });
  await write('stashpa', svg(body, site.sand),
    'A fanned pile of blank index cards across the banner, with one card in green: an abstract picture of saving things to come back to.',
    'Abstract seeded composition (seed 11) for StashPA; no source checkout was inspected and the cards carry no links, messages, summaries or personal data.');
}

// Photo and calibration table. The original photo at native resolution beside the team's six colour-calibration runs.
{
  const photo = await source('public/images/robot.png');
  const split = 560;
  // Trim the 45 px enclosure-bar strip; the remaining 616×635 frame is cropped, not enlarged.
  const crop = await sharp(photo).extract({ left: 45 + 28, top: 18, width: split, height: H }).png().toBuffer();
  const { runs, colours } = data.robotCalibration;
  const names = Object.keys(colours);
  // Swatches stand in for the tile names; the sheet holds sensor readings, not tile colours.
  const swatch = { White: '#ECE9E0', Black: '#1E2220', Red: '#C2483B', Green: '#3F7F55', Orange: '#DD8840', Purple: '#7559A0', Blue: '#3E6DAE' };
  const x0 = split + 24, rowH = H / (names.length + 1), labelW = 134, cw = (W - x0 - labelW - 16) / (runs.length * 3);
  const col = (ci, r) => x0 + labelW + (ci * runs.length + r + 0.5) * cw;
  // Each channel's columns sit on a tint of that channel; every number is inked on one shared 0–max scale
  // from pale to the channel's deep colour, so magnitudes compare across channels (red readings stay faint).
  const channel = ['#B23A2E', site.green, '#2D5B94'];
  const max = Math.max(...names.flatMap(n => colours[n].flat()));
  const ink = (v, ci) => mix('#C4C0B4', channel[ci], 0.12 + 0.88 * v / max);
  let body = '';
  channel.forEach((c, ci) => { body += `<rect x="${x0 + labelW + ci * runs.length * cw}" y="0" width="${runs.length * cw}" height="${H}" fill="${c}" fill-opacity="${ci === 1 ? .09 : .07}"/>`; });
  ['R', 'G', 'B'].forEach((c, ci) => runs.forEach((_, r) => { body += text(col(ci, r), rowH * 0.62, r === 0 ? c : '·', 20, channel[ci], 700, 'middle', { family: fonts.mono }); }));
  names.forEach((n, i) => {
    const y = rowH * (i + 1);
    body += line(x0, y, W, y, site.ink, 1, 'stroke-opacity=".15"');
    body += `<rect x="${x0}" y="${y + 14}" width="14" height="${rowH - 28}" fill="${swatch[n]}" stroke="${site.ink}" stroke-opacity="${n === 'White' ? .3 : 0}"/>`;
    body += text(x0 + 26, y + rowH * 0.62, n, 22, site.ink, 700, 'start', { family: fonts.display });
    colours[n].forEach((rgb, r) => rgb.forEach((v, ci) => { body += text(col(ci, r), y + rowH * 0.62, String(v), 17, ink(v, ci), 700, 'middle', { family: fonts.mono }); }));
  });
  await write('autonomous-robot', await sharp(Buffer.from(svg(body))).composite([{ input: crop, left: 0, top: 0 }]).png().toBuffer(),
    'The team’s mBot maze robot photographed beside its colour-calibration table: six test runs of red, green and blue light-sensor readings for white, black, red, green, orange, purple and blue tiles, each channel’s columns tinted in its colour and every reading inked darker the higher it is.',
    'Existing public/images/robot.png (original project photograph, 661×635), left 45 px enclosure bar trimmed and cropped to 560×600 at native resolution. Readings from the author-supplied Google Sheet “CG1111A mBot Colour Calibration”, tabs Test C1–C6 (snapshot robotCalibration, retrieved 30 November 2026), typeset unaltered. Swatches are representative colours for the tile names, not measured tile colours. Column tints mark the R, G and B channels; number colour runs from pale to the channel colour on one shared 0–max scale, so red readings (0–17) stay faint.');
}

// Deadline streams (illustrative, approved 1 December 2026). Task ribbons enter wide from the left, split into
// thinner session strands and narrow toward their deadlines. Seeded; no scheduler data.
{
  const r = seeded(6), ends = [520, 860, 1180, 1460], colours = [site.green, site.clay, '#E3B34A', '#2F5A8F', '#7FA08E', '#D98C62'];
  let body = '';
  for (let k = 0; k < 9; k++) {
    const y0 = 20 + k * 64 + r() * 20, w0 = 50 + r() * 30, end = ends[k % ends.length], y1 = 80 + r() * 440, c = colours[k % colours.length];
    const n = 2 + Math.floor(r() * 3);
    for (let s = 0; s < n; s++) {
      const off = (s - (n - 1) / 2) * (w0 / n), ye = y1 + (s - (n - 1) / 2) * 20, wEnd = 8, a0 = y0 + off - w0 / (2 * n), a1 = y0 + off + w0 / (2 * n);
      body += `<path d="M-20 ${a0} C ${end * 0.45} ${a0}, ${end * 0.6} ${ye - wEnd / 2}, ${end} ${ye - wEnd / 2} L ${end} ${ye + wEnd / 2} C ${end * 0.6} ${ye + wEnd / 2}, ${end * 0.45} ${a1}, -20 ${a1} Z" fill="${c}" fill-opacity=".72"/>`;
    }
  }
  await write('please-help-me', svg(body, site.sand),
    'Illustrative deadline streams: nine coloured task ribbons enter wide from the left, split into thinner session strands and narrow as they run toward their deadlines, on sand.',
    'Illustrative composition (seed 6), approved by the author on 1 December 2026: an interpretation of the scheduler splitting tasks into sessions before their deadlines. No scheduler output, task or calendar data is drawn. Ground is the site sand #EDEAE0, shared with StashPA (4 December 2026).');
}

// Glass rooms (illustrative, approved 1 December 2026). Two translucent isometric rooms, Room blue and clay,
// overlapping on a lit shared floor; the lowercase wordmark sits bottom left of the 1.6:1 card crop (x 380) (an author-requested title exception).
{
  const blue = '#1F5BFF', navy = '#0B1B4A';
  const defs = `<linearGradient id="room-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${blue}" stop-opacity=".85"/><stop offset="1" stop-color="${blue}" stop-opacity=".35"/></linearGradient><linearGradient id="room-b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${site.clay}" stop-opacity=".85"/><stop offset="1" stop-color="${site.clay}" stop-opacity=".35"/></linearGradient>`;
  const iso = (x, y, w, d, h) => ({ top: `M${x} ${y} l${w} ${-w * .5} l${d} ${d * .5} l${-w} ${w * .5} Z`, left: `M${x} ${y} l${d} ${d * .5} v${h} l${-d} ${-d * .5} Z`, right: `M${x + d} ${y + d * .5} l${w} ${-w * .5} v${h} l${-w} ${w * .5} Z` });
  const glass = (x, y, w, d, h, g) => { const p = iso(x, y, w, d, h); return `<path d="${p.left}" fill="url(#${g})" fill-opacity=".55"/><path d="${p.right}" fill="url(#${g})" fill-opacity=".75"/><path d="${p.top}" fill="url(#${g})" fill-opacity=".4"/><path d="${p.top} ${p.left} ${p.right}" fill="none" stroke="${site.ink}" stroke-opacity=".25" stroke-width="1.5"/>`; };
  let body = glass(180, 330, 560, 420, 260, 'room-a') + glass(640, 380, 560, 420, 260, 'room-b');
  body += `<path d="M640 380 l230 -115 l230 115 l-230 115 Z" fill="#FFFFFF" fill-opacity=".55"/>`;
  body += text(380, H - 44, 'room.', 58, navy, 700, 'start', { family: fonts.display });
  await write('room', svg(body, '#EEF2FB', defs),
    'Illustrative glass rooms: two translucent isometric rooms, one Room blue and one clay, overlap on a lit shared floor where their contexts meet, with the lowercase wordmark room. in navy at the bottom left.',
    'Illustrative composition approved by the author on 1 December 2026: two agents’ workspaces as overlapping rooms. Blue #1F5BFF and navy #0B1B4A follow the Room logo; the room. wordmark is an author-requested title. No product output is drawn.');
}

// Original wordmark. The 432×92 Travlah! logo, unchanged in shape and colour, centred on the
// site sand #EDEAE0, StashPA's ground (author request, 4 December 2026).
// It is enlarged 2x and its anti-aliased edge re-sharpened so the mark stays crisp rather than soft.
{
  const scale = 2, w = 432 * scale, h = 92 * scale;
  const big = await sharp(await source('public/images/projects/travlah.webp')).resize(w, h, { kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer();
  // Re-sharpen the alpha edge with a steep ramp around 50% coverage; colour stays the logo's own black.
  for (let i = 3; i < big.length; i += 4) big[i] = Math.round(255 * Math.min(1, Math.max(0, (big[i] / 255 - 0.5) * 3 + 0.5)));
  const mark = await sharp(big, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  await write('travlah', await sharp(Buffer.from(svg('', site.sand))).composite([{ input: mark, left: Math.round((W - w) / 2), top: Math.round((H - h) / 2) }]).png().toBuffer(),
    'The Travlah! wordmark in black, with a tick through the v, centred on a plain sand banner.',
    'bt3103-travlah/public/travlah-logo.png, retained as travlah.webp (432×92); enlarged 2x (lanczos) with the anti-aliased edge re-sharpened, centred on the site sand #EDEAE0, shared with StashPA and Please Help Me. Original mark, no invented content.');
}

// Reinstated first-generation composition, refined (author's choice, 30 November 2026): the app's own cart icon,
// the wordmark in Futura and two fanned vouchers. The vouchers are a conceptual graphic, not real vouchers.
// Card-safe layout (1 December 2026): cart, wordmark and the voucher stubs sit inside x 360–1240 so the 1.6:1 card crop keeps all three.
{
  const teal = '#244C50', gold = '#D3BC85', ink = '#6E5F40';
  const cart = await source('public/images/projects/banner-sources/shopping-cart.png');
  let seed = 4; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const voucher = fill => {
    const w = 620, h = 330, n = 46;
    let v = `<path d="M0 0H${w}V${h / 2 - n}A${n} ${n} 0 0 0 ${w} ${h / 2 + n}V${h}H0V${h / 2 + n}A${n} ${n} 0 0 0 0 ${h / 2 - n}Z" fill="${fill}"/>`;
    for (let y = 22; y < h - 10; y += 18) v += circle(150, y, 3.2, teal, 'fill-opacity=".55"');
    v += `<text transform="translate(92 ${h / 2}) rotate(-90)" font-family="${fonts.display}" font-weight="700" font-size="30" letter-spacing="8" fill="${ink}" text-anchor="middle">VOUCHER</text>`;
    seed = 4;
    for (let x = 210; x < 540;) { const bw = [3, 3, 5, 8][Math.floor(rand() * 4)]; v += rect(x.toFixed(1), 92, bw, 150, ink); x += bw + [3, 4, 6][Math.floor(rand() * 3)]; }
    return v + rect(210, 262, 330, 4, ink, 0, 'fill-opacity=".35"');
  };
  const shadow = '<filter id="voucher-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#0B1E20" flood-opacity=".45"/></filter>';
  const fan = (x, y, r, s, fill) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" filter="url(#voucher-shadow)">${voucher(fill)}</g>`;
  // A third voucher, turned stub-right, bleeds off the left edge so the full-width cover has no empty band.
  const body = `<g transform="translate(255 590) rotate(164)" filter="url(#voucher-shadow)">${voucher('#B9A271')}</g>`
    + image(384, 112, 140, 140, cart, 'image/png')
    + text(384, 352, 'Hack4Good', 88, '#FBF8EE', 700, 'start', { family: fonts.display })
    + text(390, 408, 'Voucher marketplace', 34, '#C5D9D4', 400, 'start', { family: fonts.display, tracking: 2 })
    + fan(1040, 118, 9, 1, '#B9A271') + fan(1000, 146, -5, 1, gold);
  await write('hack4good-marketplace', svg(body, teal, shadow),
    'The Hack4Good marketplace’s own shopping-cart icon above the words “Hack4Good, Voucher marketplace” on deep teal, with two gold vouchers fanned off the right edge and a third, turned stub-right, bleeding off the bottom-left corner.',
    'Hack4Good2025 frontend public/shopping_cart_icon.png (banner-sources/shopping-cart.png) and the voucher/minimart routes. Reinstates the first-generation composition with Futura type and redrawn vouchers, restacked on 1 December 2026 so the cart, wordmark and voucher stubs fall inside the 1.6:1 card crop (x 360–1240); the third voucher only fills the full-width frame. The vouchers and barcode are a conceptual graphic (seed 4), not a screenshot or real voucher. No balances, users or usage implied.');
}

// Die plan (illustrative). The competition's 8×4 tile area and 24 digital pins (8 in, 8 out, 8 bidirectional, plus
// clock and reset); square waves stand for bit-banged protocol traffic. No RTL exists yet, so nothing here is a layout.
{
  const ground = '#24282A', lineInk = '#F1EEE4', faint = '#F1EEE466', wave = '#D9875D';
  const cols = 8, rows = 4, tw = 64, th = 66, mw = cols * tw, mh = rows * th;
  const x0 = (W - mw) / 2, y0 = (H - mh) / 2 + 12;
  let body = '';
  // Faint placement grid across the whole frame.
  for (let x = 0; x <= W; x += 32) body += line(x, 0, x, H, '#FFFFFF', 1, 'stroke-opacity=".04"');
  for (let y = 0; y <= H; y += 32) body += line(0, y, W, y, '#FFFFFF', 1, 'stroke-opacity=".04"');
  // Pins and their traces: 8 inputs on the left, 8 outputs on the right, 8 bidirectional along the bottom.
  const rnd = seeded(7);
  const square = (xa, xb, y, amp, seedRun) => {
    let d = `M${xa} ${y}`, x = xa, high = false;
    while (x < xb) { const step = [12, 12, 24, 36][Math.floor(seedRun() * 4)]; const nx = Math.min(xb, x + step); d += `H${nx}`; if (nx < xb) { high = !high; d += `V${y - (high ? amp : 0)}`; } x = nx; }
    return `<path d="${d}" fill="none" stroke="${wave}" stroke-width="2" stroke-linejoin="miter" stroke-opacity=".85"/>`;
  };
  for (let i = 0; i < 8; i++) {
    const y = y0 + 14 + i * ((mh - 28) / 7);
    body += line(x0 - 34, y, x0, y, lineInk, 2) + rect(x0 - 42, y - 4, 8, 8, lineInk);
    body += square(0, x0 - 50, y + 5, 10, rnd);
    body += line(x0 + mw, y, x0 + mw + 34, y, lineInk, 2) + rect(x0 + mw + 34, y - 4, 8, 8, lineInk);
    body += square(x0 + mw + 50, W, y + 5, 10, rnd);
  }
  for (let i = 0; i < 8; i++) {
    const x = x0 + 32 + i * ((mw - 64) / 7);
    body += line(x, y0 + mh, x, y0 + mh + 30, lineInk, 2) + rect(x - 4, y0 + mh + 30, 8, 8, lineInk);
    body += `<g transform="translate(${x + 5} ${H}) rotate(-90)">${square(0, H - (y0 + mh + 46), 0, 8, rnd)}</g>`;
  }
  // Clock and reset on top.
  for (const [k, x] of [[0, x0 + mw / 2 - 20], [1, x0 + mw / 2 + 20]]) {
    body += line(x, y0 - 30, x, y0, lineInk, 2) + rect(x - 4, y0 - 38, 8, 8, lineInk);
    let d = `M${x} ${y0 - 46}`;
    for (let y = y0 - 46, high = false; y > 0; y -= k ? 90 : 16) { high = !high; d += `V${Math.max(0, y - (k ? 90 : 16))}H${x + (high ? 9 : 0)}`; }
    body += `<path d="${d}" fill="none" stroke="${wave}" stroke-width="2" stroke-opacity=".85"/>`;
  }
  // The macro: an outline, its tile grid, and a faint inner block.
  body += rect(x0 + 8, y0 + 10, mw, mh, '#000000', 2, 'fill-opacity=".22"');
  body += rect(x0, y0, mw, mh, ground, 2, `stroke="${lineInk}" stroke-width="2.5"`);
  for (let c = 1; c < cols; c++) body += line(x0 + c * tw, y0, x0 + c * tw, y0 + mh, faint, 1);
  for (let r = 1; r < rows; r++) body += line(x0, y0 + r * th, x0 + mw, y0 + r * th, faint, 1);
  body += rect(x0 + tw + 14, y0 + th - 18, tw * 3 - 28, th * 2 + 36, 'none', 1, `stroke="${lineInk}" stroke-width="1.5" stroke-dasharray="6 5" stroke-opacity=".7"`);
  body += rect(x0 + tw * 4 + 14, y0 + th - 18, tw * 3 - 28, th * 2 + 36, 'none', 1, `stroke="${lineInk}" stroke-width="1.5" stroke-dasharray="6 5" stroke-opacity=".7"`);
  await write('protocol-emulator-asic', svg(body, ground),
    'An illustrative chip plan on charcoal: a rectangle divided into eight by four tiles, with eight pins on its left, eight on its right, eight along the bottom and two on top, and square-wave signals in clay running from the pins out to the edges.',
    'Illustrative (seed 7); no RTL or layout exists yet. The 8×4 tile area and pin set (8 inputs, 8 outputs, 8 bidirectional, clock and reset) follow the Jane Street protocol emulator ASIC competition rules for the Tiny Tapeout IHP 130nm shuttle; tile proportions, the dashed blocks and the waveforms are drawn, not measured or simulated.');
}

// Tick data (illustrative). A generated two-sided quote stream drawn as stepped bid and ask lines with the spread
// between them; no assessment data, symbols, results or strategy.
{
  const rnd = seeded(19), ticks = 400, dx = W / (ticks - 1);
  let mid = 0, half = 1.5;
  const bids = [], asks = [];
  for (let i = 0; i < ticks; i++) {
    if (rnd() < .35) mid += (rnd() - .5) * 2.2;
    if (rnd() < .12) half = 1 + Math.floor(rnd() * 3) * .5;
    mid += (0 - mid) * .004; // drift back slowly, so the walk stays in frame
    bids.push(mid - half); asks.push(mid + half);
  }
  const lo = Math.min(...bids), hi = Math.max(...asks), top = 70, bottom = H - 90;
  const y = v => (bottom - (v - lo) / (hi - lo) * (bottom - top)).toFixed(1);
  const steps = series => series.map((v, i) => `${i ? 'H' : 'M'}${(i * dx).toFixed(1)} ${i ? `V${y(v)}` : y(v)}`).join('') + `H${W}`;
  // The spread: the band between ask and bid, step by step.
  let band = '';
  for (let i = 0; i < ticks; i++) band += rect((i * dx).toFixed(1), y(asks[i]), (dx + .5).toFixed(1), (y(bids[i]) - y(asks[i])).toFixed(1), site.green, 0, 'fill-opacity=".08"');
  let body = band;
  for (let v = Math.ceil(lo); v <= hi; v += 2) body += line(0, y(v), W, y(v), site.ink, 1, 'stroke-opacity=".06"');
  body += `<path d="${steps(asks)}" fill="none" stroke="${site.clay}" stroke-width="2.4"/>`;
  body += `<path d="${steps(bids)}" fill="none" stroke="${site.green}" stroke-width="2.4"/>`;
  // Clock ticks along the foot, every tick a hairline and every tenth a longer one.
  for (let i = 0; i < ticks; i++) body += line((i * dx).toFixed(1), H - 46, (i * dx).toFixed(1), H - (i % 10 ? 38 : 26), site.ink, 1, `stroke-opacity="${i % 10 ? .18 : .4}"`);
  await write('optiver-quantfocus-2027', svg(body, site.sand),
    'An illustrative stream of tick data on sand: a stepped ask line in clay above a stepped bid line in green, the spread between them lightly shaded, over a row of fine clock-tick marks along the bottom.',
    'Illustrative and generated (seed 19): a random walk drawn as a two-sided quote over 400 clock ticks. Not assessment test data; no symbols, prices from the brief, results or strategy are shown, and none of the assessment materials are reproduced.');
}

const recipeSha256 = {};
for (const relative of ['scripts/generate-project-covers.mjs', 'scripts/lib/banner-layout.mjs']) recipeSha256[relative] = hash(await fs.readFile(path.join(root, relative)));
const manifest = { size: { width: bannerSpec.width, height: bannerSpec.height }, generation: 'Deterministic SVG composition, source-image crops, and saved-data plots; no generative image model. See docs/project-cover-designs.md.', fontFamilies: fonts, recipeSha256, sourceSnapshotSha256: hash(await fs.readFile(snapshotPath)), assetSha256: imageSources, images };
await fs.writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Generated ${images.length} full-width project banners (${Math.round(images.reduce((sum, i) => sum + i.bytes, 0) / 1024)} KiB total).`);
