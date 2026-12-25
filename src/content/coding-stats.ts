/**
 * The small stats table beside Background (/experience#coding-stats). Its "Last updated" is the older of the two dates.
 *
 * `codeforcesStats` and `leetcodeStats` are refreshed weekly: change only the numbers and that source's `asOf`, and leave
 * both alone when its site can't be read, so a number never carries a newer date than its check. Where to read them:
 * - Codeforces: https://codeforces.com/api/user.info?handles=snatzehua (`rating`, `maxRating`).
 * - LeetCode: solved problems by difficulty, from its public GraphQL endpoint:
 *   https://leetcode.com/graphql?query=%7BmatchedUser(username%3A%22snatzehua%22)%7BsubmitStatsGlobal%7BacSubmissionNum%7Bdifficulty%20count%7D%7D%7D%7D
 */
export type CodeforcesStats = { url: string; rating: number; maxRating: number; asOf: string };
export type LeetcodeStats = { url: string; solved: { easy: number; medium: number; hard: number }; asOf: string };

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
