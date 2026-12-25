/**
 * The small stats table beside Background (/experience#coding-stats). Its "Last updated" is the older of the two dates.
 *
 * `codeforcesStats` and `leetcodeStats` are refreshed weekly: change only the numbers and that source's `asOf`, and leave
 * both alone when its site can't be read, so a number never carries a newer date than its check. Where to read them:
 * - Codeforces: https://codeforces.com/api/user.info?handles=snatzehua (`rating`, `maxRating`).
 * - LeetCode: the per-language counts on https://leetcode.com/u/snatzehua/. Never add them up: a problem solved in two
 *   languages counts in both.
 */
export type CodeforcesStats = { url: string; rating: number; maxRating: number; asOf: string };
export type LeetcodeStats = { url: string; solvedByLanguage: { language: string; solved: number }[]; asOf: string };

export const codeforcesStats: CodeforcesStats = {
  url: "https://codeforces.com/profile/snatzehua",
  rating: 1173,
  maxRating: 1173,
  asOf: "2026-12-25",
};

export const leetcodeStats: LeetcodeStats = {
  url: "https://leetcode.com/u/snatzehua/",
  solvedByLanguage: [
    { language: "Java", solved: 90 },
    { language: "Python", solved: 74 },
    { language: "MySQL", solved: 43 },
  ],
  asOf: "2026-12-25",
};
