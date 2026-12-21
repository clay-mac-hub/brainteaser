// Prints js/games/water-sort-levels.js. Every level is solved before it is accepted, and graded
// by how often random pouring happens to win: the lower that is, the harder the level.
// Run from the project folder (uses the JavaScript engine built into macOS):
//   JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
//   $JSC -m tools/make_water_sort_levels.mjs > /tmp/levels.js && mv /tmp/levels.js js/games/water-sort-levels.js
import { solve, usefulMoves, pour, isSolved, isComplete } from "../js/games/water-sort-rules.js";

// tier, colors, empty tubes, random win % (lowest, highest), shortest solution (lowest, highest)
const PLAN = [
  ["Easy", 2, 1, 90, 100, 4, 5], ["Easy", 3, 2, 95, 100, 6, 7], ["Easy", 3, 2, 95, 100, 8, 8],
  ["Easy", 3, 2, 95, 100, 9, 11], ["Easy", 4, 2, 95, 100, 10, 11], ["Easy", 4, 2, 90, 100, 12, 12],
  ["Easy", 4, 2, 80, 95, 13, 14], ["Easy", 5, 2, 90, 100, 13, 14], ["Easy", 5, 2, 85, 92, 15, 15],
  ["Easy", 5, 2, 70, 85, 15, 17],
  ["Medium", 6, 2, 75, 85, 16, 18], ["Medium", 6, 2, 60, 75, 18, 20], ["Medium", 7, 2, 60, 70, 19, 21],
  ["Medium", 7, 2, 45, 60, 21, 23], ["Medium", 4, 1, 35, 50, 9, 12], ["Medium", 4, 1, 20, 35, 11, 14],
  ["Medium", 8, 2, 35, 45, 23, 25], ["Medium", 8, 2, 25, 35, 24, 26], ["Medium", 5, 1, 18, 28, 13, 15],
  ["Medium", 5, 1, 10, 18, 14, 17],
  ["Hard", 7, 2, 10, 20, 21, 24], ["Hard", 8, 2, 8, 16, 24, 27], ["Hard", 6, 1, 7, 12, 16, 19],
  ["Hard", 6, 1, 3, 7, 17, 20], ["Hard", 8, 2, 2, 7, 25, 28], ["Hard", 7, 1, 2, 5, 18, 22],
  ["Hard", 7, 1, 1, 2, 20, 24], ["Hard", 8, 1, 1, 3, 22, 26], ["Hard", 8, 1, 0, 1, 23, 27],
  ["Hard", 8, 1, 0, 0.5, 25, 28],
];

let seed = 2024;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = (n) => Math.floor(random() * n);

function deal(colors, empties) {
  const layers = [..."abcdefgh".slice(0, colors).repeat(4)];
  for (let i = layers.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [layers[i], layers[j]] = [layers[j], layers[i]];
  }
  const tubes = [];
  for (let i = 0; i < colors; i++) tubes.push(layers.slice(i * 4, i * 4 + 4).join(""));
  return [...tubes, ...Array(empties).fill("")];
}

function randomWinRate(start, games) {
  let wins = 0;
  for (let g = 0; g < games; g++) {
    let tubes = start;
    for (let m = 0; m < 150; m++) {
      if (isSolved(tubes)) { wins++; break; }
      const moves = usefulMoves(tubes);
      if (!moves.length) break;
      tubes = pour(tubes, ...moves[pick(moves.length)]);
    }
  }
  return (100 * wins) / games;
}

const lines = PLAN.map(([tier, colors, empties, lowWin, highWin, lowBest, highBest]) => {
  for (let tries = 0; tries < 200000; tries++) {
    const tubes = deal(colors, empties);
    if (tubes.some(isComplete)) continue;
    const quick = solve(tubes, { weight: 3, limit: 60000 });
    if (!quick?.moves) continue;
    const best = solve(tubes)?.moves?.length;
    if (!best || best < lowBest || best > highBest) continue;
    const win = randomWinRate(tubes, 400);
    if (win < lowWin || win > highWin) continue;
    return `  { tier: "${tier}", tubes: [${tubes.map((t) => `"${t}"`).join(", ")}] }, // shortest ${best}, random play wins ${win}%`;
  }
  throw new Error(`No level found for ${tier} ${colors}/${empties}`);
});

print(`// Each string is a tube from bottom to top, and each letter is a color. "" is an empty tube.
// Every color must appear exactly 4 times. Letters go from a to h.
// Add new levels at the end. The app works out the shortest solution by itself.
export default [
${lines.join("\n")}
];`);
