import cropYieldResearch from "./crop-yield-research";
import room from "./room";
import stashpa from "./stashpa";
import pleaseHelpMe from "./please-help-me";
import amazonRecommendation from "./amazon-recommendation";
import autonomousRobot from "./autonomous-robot";
import gdelt from "./gdelt-sentiment";
import openclaw from "./openclaw-network";
import careersphere from "./careersphere";
import stateOfTheStrait from "./state-of-the-strait";
import bankAccountFraud from "./bank-account-fraud";
import bitcoinFraudGraph from "./bitcoin-fraud-graph";
import jurai from "./jurai";
import travlah from "./travlah";
import hack4goodMarketplace from "./hack4good-marketplace";
import hmmPosTagger from "./hmm-pos-tagger";
import protocolEmulatorAsic from "./protocol-emulator-asic";
import optiverQuantfocus from "./optiver-quantfocus-2027";
import { newestFirst } from "../types";

export const projects = newestFirst([
  protocolEmulatorAsic, optiverQuantfocus, cropYieldResearch, room, careersphere, stashpa, pleaseHelpMe, gdelt, bitcoinFraudGraph,
  jurai, stateOfTheStrait, amazonRecommendation, autonomousRobot,
  bankAccountFraud, travlah, hack4goodMarketplace,
  hmmPosTagger, openclaw,
]);
export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
