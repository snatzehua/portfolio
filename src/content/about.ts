/**
 * "Some things about me": the lines on the homepage's bulletin board (home-about.tsx), above Projects. Written only by
 * the author: never draft, paraphrase or fill these in. Each line accepts `*italic*` and `[text](https://…)` or
 * `[text](/site/path)` links. Until there is at least one line the board is left off the page (development shows where
 * it will go). A line given as `{ text, items }` ends in its items as a bracketed list: "text [a, b, c]."
 */
export type AboutLine = string | { text: string; items: string[] };

export const aboutLines: AboutLine[] = [
  "Currently exploring the accuracy and agency of [personal agents](/projects/please-help-me), and [microchip design](/projects/protocol-emulator-asic).",
  "Studying business analytics at [NUS School of Computing](https://www.comp.nus.edu.sg/), specialising in machine learning and financial analytics, previously computer engineering at NUS School of Computing.",
  "On exchange at [DTU](https://www.dtu.dk/english/), studying Master's courses in algorithms and machine learning.",
  {
    text: "Picking up various forms of creation, including",
    items: ["[writing](/writing)", "[vlogging](/lifestyle)", "[software](/projects)", "design"],
  },
];
