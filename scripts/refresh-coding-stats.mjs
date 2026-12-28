/**
 * Refreshes the Codeforces and LeetCode numbers in src/content/coding-stats.ts, and the Codeforces rank title that goes with
 * the rating (Codeforces' own `rank` field, such as "pupil"). Run by .github/workflows/coding-stats.yml.
 *
 *   node scripts/refresh-coding-stats.mjs [checkout …]     (default: this repository)
 *
 * Each site is read once and the same numbers go into every checkout given. A source's `asOf` moves only when its numbers
 * change. A site that can't be read, or answers with something unexpected, keeps its saved numbers and makes the script
 * exit with 1 after the other one is written. Kattis is never read: its robots.txt disallows user pages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const USERNAME = 'snatzehua';
const STATS_FILE = 'src/content/coding-stats.ts';

const wholeNumber = (value, name) => {
  if (!Number.isInteger(value) || value < 0) throw new Error(`${name} is not a whole number: ${JSON.stringify(value)}`);
  return value;
};

/** Codeforces' rank titles, lowest first, as its API spells them. Kept in step with `codeforcesRanks` in coding-stats.ts. */
export const CODEFORCES_RANKS = [
  'newbie', 'pupil', 'specialist', 'expert', 'candidate master', 'master', 'international master', 'grandmaster',
  'international grandmaster', 'legendary grandmaster',
];

export function parseCodeforces(body) {
  const user = body?.status === 'OK' ? body.result?.[0] : undefined;
  if (user?.handle?.toLowerCase() !== USERNAME) throw new Error('no such user in the answer');
  const rating = wholeNumber(user.rating, 'rating');
  const maxRating = wholeNumber(user.maxRating, 'maxRating');
  if (maxRating < rating) throw new Error('maxRating is below rating');
  const rank = user.rank;
  if (!CODEFORCES_RANKS.includes(rank)) throw new Error(`unknown rank: ${JSON.stringify(rank)}`);
  return { rating, maxRating, rank };
}

export function parseLeetcode(body) {
  const counts = body?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  if (!Array.isArray(counts)) throw new Error('no such user in the answer');
  const count = (difficulty) => wholeNumber(counts.find((entry) => entry.difficulty === difficulty)?.count, difficulty);
  const solved = { easy: count('Easy'), medium: count('Medium'), hard: count('Hard') };
  if (solved.easy + solved.medium + solved.hard !== count('All')) throw new Error('the difficulties do not add up to All');
  return solved;
}

const leetcodeQuery = `{matchedUser(username:"${USERNAME}"){submitStatsGlobal{acSubmissionNum{difficulty count}}}}`;
const sources = [
  {
    name: 'Codeforces',
    record: 'codeforcesStats',
    url: `https://codeforces.com/api/user.info?handles=${USERNAME}`,
    parse: parseCodeforces,
  },
  {
    name: 'LeetCode',
    record: 'leetcodeStats',
    url: `https://leetcode.com/graphql?query=${encodeURIComponent(leetcodeQuery)}`,
    parse: parseLeetcode,
  },
];

/** The text of one exported record, and where it sits in the file. */
function findRecord(text, record) {
  const match = new RegExp(`export const ${record}: \\w+ = \\{[\\s\\S]*?\\n\\};`).exec(text);
  if (!match) throw new Error(`${record} not found in ${STATS_FILE}`);
  return { body: match[0], start: match.index, end: match.index + match[0].length };
}

/** A field's value is a whole number or a double-quoted string without quotes or backslashes inside. */
const VALUE = '\\d+|"[^"\\\\\\n]*"';

/** The pattern for one field; `optional` lets it be missing (a checkout from before the field was added). */
function fieldPattern(body, field, value, optional = false) {
  const pattern = new RegExp(`(\\b${field}: )(${value})`, 'g');
  const count = [...body.matchAll(pattern)].length;
  if (count > 1 || (count === 0 && !optional)) throw new Error(`expected exactly one ${field}`);
  return count ? pattern : null;
}

const asText = (value) => (typeof value === 'string' ? JSON.stringify(value) : String(value));

/** Reads the fields named (numbers, or strings such as `rank`); a field the record lacks reads as undefined. */
export function readRecord(text, record, fields) {
  const { body } = findRecord(text, record);
  const read = (field, value, optional) => fieldPattern(body, field, value, optional)?.exec(body)[2];
  const parse = (raw) => (raw === undefined ? undefined : raw.startsWith('"') ? raw.slice(1, -1) : Number(raw));
  return {
    values: Object.fromEntries(fields.map((field) => [field, parse(read(field, VALUE, true))])),
    asOf: read('asOf', '"\\d{4}-\\d{2}-\\d{2}"').slice(1, -1),
  };
}

/** Writes the values and the date in place; a field the record lacks is added on its own line just above `asOf`. */
export function writeRecord(text, record, values, asOf) {
  const { body, start, end } = findRecord(text, record);
  let next = body.replace(fieldPattern(body, 'asOf', '"[^"]*"'), `$1"${asOf}"`);
  for (const [field, value] of Object.entries(values)) {
    if (typeof value === 'string' && /["\\\n]/.test(value)) throw new Error(`${field} holds a character it can't: ${value}`);
    const pattern = fieldPattern(next, field, VALUE, true);
    next = pattern
      ? next.replace(pattern, (_, label) => `${label}${asText(value)}`)
      : next.replace(/\n(\s*)asOf: /, (line, indent) => `\n${indent}${field}: ${asText(value)},${line}`);
  }
  return text.slice(0, start) + next + text.slice(end);
}

/**
 * Puts one source's values (its numbers, and for Codeforces the rank title) into every file text. If a file already holds
 * them, its date is used (the earliest, if several do), so `main` and `dev` end up identical and never conflict; otherwise
 * the date is today.
 */
export function applyNumbers(texts, record, values, today) {
  const fields = Object.keys(values);
  const dates = texts
    .map((text) => readRecord(text, record, fields))
    .filter((saved) => fields.every((field) => saved.values[field] === values[field]))
    .map((saved) => saved.asOf)
    .sort();
  return texts.map((text) => writeRecord(text, record, values, dates[0] ?? today));
}

async function read({ url, parse }) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return parse(await response.json());
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 5_000));
    }
  }
}

async function main() {
  const checkouts = process.argv.length > 2 ? process.argv.slice(2) : ['.'];
  const files = checkouts.map((checkout) => path.join(checkout, STATS_FILE)).filter((file) => {
    if (fs.existsSync(file)) return true;
    console.log(`${file} does not exist yet; skipped.`);
    return false;
  });
  const saved = files.map((file) => fs.readFileSync(file, 'utf8'));
  let texts = saved;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore' }).format(new Date());

  const results = await Promise.allSettled(sources.map(read));
  results.forEach((result, index) => {
    const { name, record } = sources[index];
    if (result.status === 'rejected') {
      console.log(`::error::${name} could not be read, so its saved numbers stay: ${result.reason.message}`);
      process.exitCode = 1;
      return;
    }
    console.log(`::notice::${name}: ${JSON.stringify(result.value)}`);
    texts = applyNumbers(texts, record, result.value, today);
  });
  files.forEach((file, index) => {
    if (texts[index] !== saved[index]) fs.writeFileSync(file, texts[index]);
    console.log(`${file}: ${texts[index] === saved[index] ? 'no change' : 'updated'}`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
