// Every game in the app, in the order shown on the home screen.
import lightsOut from "./lights-out.js";
import codeBreaker from "./code-breaker.js";
import dominoRegions from "./domino-regions.js";
import logicGrid from "./logic-grid.js";
import memoryPatterns from "./memory-patterns.js";
import numberSequences from "./number-sequences.js";
import ruleMachine from "./rule-machine.js";
import safePath from "./safe-path.js";
import slidingBlocks from "./sliding-blocks.js";
import truthAndLies from "./truth-and-lies.js";
import waterSort from "./water-sort.js";

export const games = [
  lightsOut, numberSequences, codeBreaker, waterSort, logicGrid, memoryPatterns, slidingBlocks,
  dominoRegions, truthAndLies, safePath, ruleMachine,
];

// Games to announce on the home screen before they are built, as { name, tagline }.
export const comingSoon = [];
