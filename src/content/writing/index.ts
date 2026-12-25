import icpcChallenge2 from "./icpc-challenge-2";
import shadowboxing from "./shadowboxing";
import shutTheBox from "./shut-the-box";
import subtiles from "./subtiles-2";
import stateOfAffairs from "./state-of-affairs";
import whatWouldWeStillWantToMake from "./what-would-we-still-want-to-make";
import { newestFirst } from "../types";

export const writingEntries = newestFirst([icpcChallenge2, shadowboxing, shutTheBox, subtiles, stateOfAffairs, whatWouldWeStillWantToMake]);
export function getWriting(slug: string) {
  return writingEntries.find((entry) => entry.slug === slug);
}
