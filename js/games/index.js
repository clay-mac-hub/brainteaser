// Every game in the app, in the order shown on the home screen.
// number-sequences.js, rule-machine.js, scrambled-keypad.js and find-the-mistake.js are parts of Crack the Pattern.
import lightsOut from "./lights-out.js";
import codeBreaker from "./code-breaker.js";
import crackThePattern from "./crack-the-pattern.js";
import dominoRegions from "./domino-regions.js";
import logicGrid from "./logic-grid.js";
import memoryPatterns from "./memory-patterns.js";
import safeCracker from "./safe-cracker.js";
import safePath from "./safe-path.js";
import treasureHeist from "./treasure-heist.js";
import truthAndLies from "./truth-and-lies.js";
import waterSort from "./water-sort.js";

export const games = [
  lightsOut, crackThePattern, codeBreaker, waterSort, logicGrid, memoryPatterns, treasureHeist,
  dominoRegions, truthAndLies, safePath, safeCracker,
];

// Games to announce on the home screen before they are built, as { name, tagline }.
export const comingSoon = [];
