// Makes one Water Sort level, chosen by number. Run them all with: sh tools/make_water_sort_levels.sh
//
// Two tests keep levels about thinking instead of patience:
//  - The "obvious player" always makes the most natural pour and never looks ahead. Past the first
//    few levels it must nearly always fail. A "twist" is a point in the shortest solution where
//    every natural pour leads to a dead end. A "trap" is a point where some pour does.
//  - Every special tube must matter: without its rule the solution would be shorter, and without
//    the tube itself the level would be longer or impossible.
import { load, solve, usefulMoves, pour, run, isSolved, isComplete, CAPACITY } from "../js/games/water-sort-rules.js";

// tier, colors, plain empty tubes, special tubes, obvious player's win % (lowest, highest),
// fewest twists, shortest solution (lowest, highest)
const PLAN = [
  ["Easy", 2, 1, [], 90, 100, 0, 4, 5], ["Easy", 3, 2, [], 100, 100, 0, 7, 9],
  ["Easy", 4, 1, [], 45, 70, 0, 8, 12], ["Easy", 4, 1, [], 25, 45, 0, 8, 12],
  ["Easy", 4, 1, [], 10, 25, 0, 8, 12], ["Easy", 5, 1, [], 5, 15, 0, 11, 15],
  ["Easy", 4, 1, [], 0, 5, 1, 9, 12], ["Easy", 5, 1, [], 0, 5, 1, 11, 15],
  ["Easy", 4, 1, [], 0, 1, 1, 9, 13], ["Easy", 5, 1, [], 0, 5, 1, 10, 17],

  ["Medium", 5, 1, [], 0, 1, 1, 12, 17], ["Medium", 6, 1, [], 0, 2, 0, 14, 20],
  ["Medium", 4, 1, ["only"], 0, 35, 0, 8, 13], ["Medium", 5, 1, ["only"], 0, 5, 1, 11, 16],
  ["Medium", 5, 1, ["only"], 0, 1, 1, 11, 17],
  ["Medium", 4, 1, ["lock"], 0, 35, 0, 8, 13], ["Medium", 5, 1, ["lock"], 0, 5, 0, 10, 17],
  ["Medium", 5, 1, ["lock"], 0, 1, 1, 11, 17],
  ["Medium", 5, 1, ["only", "lock"], 0, 5, 1, 11, 17], ["Medium", 5, 1, ["only", "lock"], 0, 1, 1, 11, 18],

  ["Hard", 4, 2, ["exit"], 0, 35, 0, 8, 14], ["Hard", 5, 2, ["exit"], 0, 5, 1, 11, 17],
  ["Hard", 5, 2, ["exit"], 0, 1, 1, 11, 18],
  ["Hard", 5, 1, ["exit", "only"], 0, 1, 1, 11, 18], ["Hard", 5, 2, ["exit", "lock"], 0, 1, 1, 11, 18],
  ["Hard", 6, 1, ["exit", "only"], 0, 1, 1, 14, 21], ["Hard", 6, 2, ["exit", "lock"], 0, 1, 1, 14, 21],
  ["Hard", 5, 1, ["exit", "only", "lock"], 0, 1, 1, 11, 19], ["Hard", 6, 1, ["exit", "only", "lock"], 0, 1, 1, 14, 22],
  ["Hard", 6, 1, ["exit", "only", "lock"], 0, 1, 1, 15, 23],
];

let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = (list) => list[Math.floor(random() * list.length)];

function deal(colors, empties, specials) {
  const letters = [..."abcdefgh".slice(0, colors)];
  const layers = letters.flatMap((c) => Array(CAPACITY).fill(c));
  for (let i = layers.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [layers[i], layers[j]] = [layers[j], layers[i]];
  }
  const tubes = [];
  for (let i = 0; i < colors; i++) tubes.push(layers.slice(i * CAPACITY, (i + 1) * CAPACITY).join(""));
  let last = tubes.length - 1; // special tubes that start full are taken from the end
  if (specials.includes("exit")) {
    tubes[last] = { layers: tubes[last], exit: true };
    last--;
  }
  const lateral = [];
  if (specials.includes("lock")) {
    if (random() < 0.5) {
      const choices = letters.filter((c) => !tubes[last].includes(c));
      if (!choices.length) return null;
      tubes[last] = { layers: tubes[last], lock: pick(choices) };
    } else lateral.push({ layers: "", lock: pick(letters) });
  }
  if (specials.includes("only")) lateral.push({ layers: "", only: pick(letters) });
  return [...tubes, ...Array(empties).fill(""), ...lateral];
}

// The pours a person would reach for first: join matching colors, else use a spare tube,
// preferably to uncover something useful.
function naturalMoves(rules, tubes) {
  let best = 0, out = [];
  for (const [from, to] of usefulMoves(rules, tubes)) {
    const block = run(tubes[from]), source = tubes[from];
    let score;
    if (tubes[to] || rules[to]?.only) score = block <= CAPACITY - tubes[to].length ? 4 : 1;
    else {
      const under = source.slice(0, -block);
      const open = (letter) => tubes.some((t, i) => i !== from && t && t[t.length - 1] === letter);
      score = open(under[under.length - 1]) || open(source[source.length - 1]) ? 3 : 2;
    }
    if (score > best) { best = score; out = []; }
    if (score === best) out.push([from, to]);
  }
  return out;
}

function obviousWinRate(rules, start, games, enough = Infinity) {
  let wins = 0;
  for (let g = 0; g < games && wins < enough; g++) {
    let tubes = start;
    for (let m = 0; m < 100; m++) {
      if (isSolved(tubes)) { wins++; break; }
      const moves = naturalMoves(rules, tubes);
      if (!moves.length) break;
      tubes = pour(tubes, ...pick(moves));
    }
  }
  return (100 * wins) / games;
}

const possible = (rules, tubes) => !!solve(rules, tubes, { weight: 3, limit: 60000 })?.moves;
const shortest = (rules, tubes) => solve(rules, tubes, { limit: 60000 })?.moves?.length ?? Infinity;

function wrongTurns(rules, start, moves) {
  let tubes = start, twist = 0, trap = 0;
  for (const move of moves) {
    if (naturalMoves(rules, tubes).every((m) => !possible(rules, pour(tubes, ...m)))) twist++;
    if (usefulMoves(rules, tubes).some((m) => !possible(rules, pour(tubes, ...m)))) trap++;
    tubes = pour(tubes, ...move);
  }
  return { twist, trap };
}

function specialsMatter(rules, tubes, best) {
  return rules.every((rule, i) => {
    if (!rule) return true;
    if (shortest(rules.map((r, j) => (j === i ? null : r)), tubes) >= best) return false;
    if (tubes[i]) return true;
    const without = (list) => list.filter((_, j) => j !== i);
    return shortest(without(rules), without(tubes)) > best;
  });
}

function attempt([tier, colors, empties, specials, lowWin, highWin, minTwists, lowBest, highBest]) {
  const dealt = deal(colors, empties, specials);
  if (!dealt) return null;
  const { tubes, rules } = load({ tubes: dealt });
  if (tubes.some(isComplete) || !possible(rules, tubes)) return null;
  // Quick look before the slower checks. On trap levels a few wins are enough to say no.
  if (highWin <= 5 && obviousWinRate(rules, tubes, 60, 5) >= 100 * 5 / 60) return null;
  const best = solve(rules, tubes).moves;
  if (best.length < lowBest || best.length > highBest) return null;
  const sure = obviousWinRate(rules, tubes, 600);
  if (sure > highWin || sure < lowWin) return null;
  const { twist, trap } = wrongTurns(rules, tubes, best);
  if (twist < minTwists || !specialsMatter(rules, tubes, best.length)) return null;
  const text = dealt.map((t) => (typeof t === "string" ? `"${t}"`
    : `{ layers: "${t.layers}", ${t.exit ? "exit: true" : t.only ? `only: "${t.only}"` : `lock: "${t.lock}"`} }`));
  const facts = `shortest ${best.length}, obvious play wins ${sure.toFixed(0)}%, twists ${twist}, traps ${trap}`;
  return { line: `  { tier: "${tier}", tubes: [${text.join(", ")}] }, // ${facts}`,
    trap, note: `${tier} ${colors} colors ${specials.join("+") || "plain"}: ${facts}` };
}

const [number, mode, seconds = 20] = globalThis.arguments ?? [];
const index = Number(number) - 1;
seed = 6007 * (index + 1);
const endAt = Date.now() + seconds * 1000;
const hard = PLAN[index][5] <= 5;
let made = null, found = 0;
// Teaching levels take the first board that fits. Trap levels use all their time to find the
// board with the most traps.
while (Date.now() < endAt && !(made && !hard)) {
  const next = attempt(PLAN[index]);
  if (!next) continue;
  found++;
  if (!made || next.trap > made.trap) made = next;
}
if (mode === "report") print(`${number}: ${made ? made.note : "NONE FOUND " + PLAN[index].join(" ")} (${found} fit)`);
else if (made) print(made.line);
else throw new Error(`No level found for ${number}`);
