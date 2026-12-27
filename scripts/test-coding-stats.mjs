import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyNumbers, parseCodeforces, parseLeetcode, readRecord } from './refresh-coding-stats.mjs';

const codeforces = (user) => ({ status: 'OK', result: [{ handle: 'snatzehua', rating: 1200, maxRating: 1250, ...user }] });
assert.deepEqual(parseCodeforces(codeforces()), { rating: 1200, maxRating: 1250 });
assert.throws(() => parseCodeforces({ status: 'FAILED', comment: 'down' }));
assert.throws(() => parseCodeforces(codeforces({ handle: 'someone' })));
assert.throws(() => parseCodeforces(codeforces({ rating: undefined })));
assert.throws(() => parseCodeforces(codeforces({ maxRating: 1100 })));

const leetcode = (all, easy, medium, hard) => ({ data: { matchedUser: { submitStatsGlobal: { acSubmissionNum: [
  { difficulty: 'All', count: all }, { difficulty: 'Easy', count: easy }, { difficulty: 'Medium', count: medium }, { difficulty: 'Hard', count: hard },
] } } } });
assert.deepEqual(parseLeetcode(leetcode(210, 105, 97, 8)), { easy: 105, medium: 97, hard: 8 });
assert.throws(() => parseLeetcode({ data: { matchedUser: null } }));
assert.throws(() => parseLeetcode(leetcode(210, 105, 97, undefined)));
assert.throws(() => parseLeetcode(leetcode(999, 105, 97, 8)));

// Against the real file, so a change to its shape fails here rather than in the scheduled run.
const text = fs.readFileSync(new URL('../src/content/coding-stats.ts', import.meta.url), 'utf8');
const today = '2099-01-02';
const saved = readRecord(text, 'codeforcesStats', ['rating', 'maxRating']);
assert.deepEqual(applyNumbers([text], 'codeforcesStats', saved.numbers, today), [text], 'unchanged numbers leave the file alone');

const numbers = { rating: 3001, maxRating: 3002 };
const [updated] = applyNumbers([text], 'codeforcesStats', numbers, today);
assert.deepEqual(readRecord(updated, 'codeforcesStats', ['rating', 'maxRating']), { numbers, asOf: today });
assert.equal(updated.split('\n').filter((line, index) => line !== text.split('\n')[index]).length, 3, 'only the two numbers and the date change');

const solved = { easy: 901, medium: 902, hard: 903 };
const [both] = applyNumbers([updated], 'leetcodeStats', solved, today);
assert.deepEqual(readRecord(both, 'leetcodeStats', ['easy', 'medium', 'hard']), { numbers: solved, asOf: today });
assert.equal(both.slice(both.indexOf('export const kattisStats')), text.slice(text.indexOf('export const kattisStats')), 'Kattis is untouched');

// A branch that missed an earlier refresh takes the other branch's date, so the two files match.
assert.deepEqual(applyNumbers([updated, text], 'codeforcesStats', numbers, '2099-02-03'), [updated, updated]);

console.log('Coding stats refresh: parsing, rejected answers, dates and file edits checked.');
