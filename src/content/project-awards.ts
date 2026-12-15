/*
 * Competition placings, shown as a seal on the project's framed print (its label gives the placing in words to assistive technology only) (author request,
 * 14 December 2026). Only numbered placings that the project's own write-up states (its outcome and closing section),
 * worded as there; the print links to that write-up. Autonomous Robot's "best-performing robot" at the CG1111A Maze
 * Finale is shown as first place at the author's decision (14 December 2026). Orbital's Apollo level (Travlah) is a
 * level rather than a placing, so it is left out unless the author adds it.
 */
export type ProjectAward = { place: 1 | 2 | 3; event: string };

export const projectAwards: Record<string, ProjectAward> = {
  "autonomous-robot": { place: 1, event: "CG1111A Maze Finale" },
  careersphere: { place: 1, event: "PyCon SG Jobs & Skills track" },
  room: { place: 3, event: "AI Tinkerers × OpenAI hackathon" },
};

export const placeWords: Record<ProjectAward["place"], { word: string; short: string }> = {
  1: { word: "First place", short: "1st" },
  2: { word: "Second place", short: "2nd" },
  3: { word: "Third place", short: "3rd" },
};
