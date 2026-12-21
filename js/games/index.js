// Every game in the app, in the order shown on the home screen.
import lightsOut from "./lights-out.js";
import codeBreaker from "./code-breaker.js";
import logicGrid from "./logic-grid.js";
import memoryPatterns from "./memory-patterns.js";
import numberSequences from "./number-sequences.js";
import slidingBlocks from "./sliding-blocks.js";
import waterSort from "./water-sort.js";

export const games = [
  lightsOut, numberSequences, codeBreaker, waterSort, logicGrid, memoryPatterns, slidingBlocks,
];

// Games to announce on the home screen before they are built, as { name, tagline }.
export const comingSoon = [];
