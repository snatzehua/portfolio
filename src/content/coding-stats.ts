/**
 * The line of stats under the Background title (/experience#coding-stats). It shows LeetCode's total and one "Updated"
 * date, the latest of the three `asOf` dates (author decision, 27 December 2026).
 *
 * `codeforcesStats` and `leetcodeStats` are refreshed daily by GitHub Actions (.github/workflows/coding-stats.yml, which
 * edits these fields in place through scripts/refresh-coding-stats.mjs). A source's `asOf` is the day its current numbers
 * were first read, so it moves only when they change. The sources:
 * - Codeforces: https://codeforces.com/api/user.info?handles=snatzehua (`rating`, `maxRating`).
 * - LeetCode: solved problems by difficulty, from its public GraphQL endpoint:
 *   https://leetcode.com/graphql?query=%7BmatchedUser(username%3A%22snatzehua%22)%7BsubmitStatsGlobal%7BacSubmissionNum%7Bdifficulty%20count%7D%7D%7D%7D
 *
 * `kattisStats` is not part of that refresh: Kattis's robots.txt disallows user pages, so its score and date change only
 * when the author sends a new score.
 */
export type CodeforcesStats = { url: string; rating: number; maxRating: number; asOf: string };
export type LeetcodeStats = { url: string; solved: { easy: number; medium: number; hard: number }; asOf: string };
export type KattisStats = { url: string; score: number; asOf: string };

export const codeforcesStats: CodeforcesStats = {
  url: "https://codeforces.com/profile/snatzehua",
  rating: 1173,
  maxRating: 1173,
  asOf: "2026-12-25",
};

export const leetcodeStats: LeetcodeStats = {
  url: "https://leetcode.com/u/snatzehua/",
  solved: { easy: 104, medium: 94, hard: 7 },
  asOf: "2026-12-25",
};

export const kattisStats: KattisStats = {
  url: "https://open.kattis.com/users/snatzehua",
  score: 66.3,
  asOf: "2026-12-26",
};
