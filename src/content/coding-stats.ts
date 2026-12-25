/**
 * Competitive programming on Background (/experience#competitive-programming).
 *
 * `codeforcesStats` and `leetcodeStats` are refreshed weekly: change only the numbers and that source's `asOf`, and leave
 * both alone when its site can't be read, so a number never carries a newer date than its check. Where to read them:
 * - Codeforces: https://codeforces.com/api/user.info?handles=snatzehua (`rating`, `maxRating`).
 * - LeetCode: the per-language counts on https://leetcode.com/u/snatzehua/. Never add them up: a problem solved in two
 *   languages counts in both.
 */
export type CodeforcesStats = { url: string; rating: number; maxRating: number; asOf: string };
export type LeetcodeStats = { url: string; solvedByLanguage: { language: string; solved: number }[]; asOf: string };
export type ContestResult = { title: string; href: string; result?: string; detail: string; date: string };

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

/** Contests, strongest result first. `date` is `YYYY-MM` or `YYYY-MM-DD`; `result` is a placing the linked page shows, left out until there is one. */
export const contestResults: ContestResult[] = [
  {
    title: "Lille Kat 2026:01",
    href: "https://open.kattis.com/contests/f6p5uw/standings",
    result: "Joint 18th of 67 teams",
    detail: "Kattis contest at ITU Copenhagen, entered solo, nine problems solved",
    date: "2026-02-13",
  },
  {
    title: "ICPC 2026 Online Challenge 2",
    href: "/writing/icpc-2026-online-challenge-2",
    detail: "Ordering a team of AI agents under a token budget",
    date: "2026-12",
  },
];
