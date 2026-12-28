import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyNumbers, parseCodeforces, parseLeetcode, readRecord } from './refresh-coding-stats.mjs';

const codeforces = (user) => ({ status: 'OK', result: [{ handle: 'snatzehua', rating: 1200, maxRating: 1250, rank: 'pupil', ...user }] });
assert.deepEqual(parseCodeforces(codeforces()), { rating: 1200, maxRating: 1250, rank: 'pupil' });
assert.deepEqual(parseCodeforces(codeforces({ rank: 'candidate master' })).rank, 'candidate master');
assert.throws(() => parseCodeforces(codeforces({ rank: undefined })));
assert.throws(() => parseCodeforces(codeforces({ rank: 'Pupil' })));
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
const codeforcesFields = ['rating', 'maxRating', 'rank'];
const saved = readRecord(text, 'codeforcesStats', codeforcesFields);
assert.equal(typeof saved.values.rank, 'string', 'the rank reads as a string');
assert.deepEqual(applyNumbers([text], 'codeforcesStats', saved.values, today), [text], 'unchanged numbers leave the file alone');

const numbers = { rating: 3001, maxRating: 3002, rank: 'legendary grandmaster' };
const [updated] = applyNumbers([text], 'codeforcesStats', numbers, today);
assert.deepEqual(readRecord(updated, 'codeforcesStats', codeforcesFields), { values: numbers, asOf: today });
assert.equal(updated.split('\n').filter((line, index) => line !== text.split('\n')[index]).length, 4, 'only the two numbers, the rank and the date change');

// A checkout from before the rank was added gains it on its own line above asOf, and nothing else moves.
const withoutRank = text.replace(/\n\s*rank: "[^"]*",/, '');
assert.notEqual(withoutRank, text);
assert.equal(readRecord(withoutRank, 'codeforcesStats', codeforcesFields).values.rank, undefined);
assert.deepEqual(applyNumbers([withoutRank, text], 'codeforcesStats', saved.values, today), [text, text]);

const solved = { easy: 901, medium: 902, hard: 903 };
const [both] = applyNumbers([updated], 'leetcodeStats', solved, today);
assert.deepEqual(readRecord(both, 'leetcodeStats', ['easy', 'medium', 'hard']), { values: solved, asOf: today });
assert.equal(both.slice(both.indexOf('export const kattisStats')), text.slice(text.indexOf('export const kattisStats')), 'Kattis is untouched');

// A branch that missed an earlier refresh takes the other branch's date, so the two files match.
assert.deepEqual(applyNumbers([updated, text], 'codeforcesStats', numbers, '2099-02-03'), [updated, updated]);

console.log('Coding stats refresh: parsing, rejected answers, ranks, dates and file edits checked.');
