// Prints js/games/logic-grid-levels.js. Every puzzle can be finished by deduction alone,
// and removing any clue would make that impossible, so no clue is wasted.
// Run it with: sh tools/make_logic_grid_levels.sh
import { load, deduce } from "../js/games/logic-grid-rules.js";
import { CATEGORIES } from "../js/games/logic-grid-words.js";

const HOME = ["pets", "houses", "drinks"], RACE = ["places", "shirts", "breakfasts"],
  TRIP = ["months", "cities", "transport"], BAKE = ["prices", "desserts", "aprons"],
  BAND = ["days", "instruments", "hats"];
const SIMPLE = ["is", "not"], BASIC = ["not", "neither", "either"],
  ORDER = [...BASIC, "is", "before"], FULL = [...ORDER, "next", "pair"];

// tier, people, categories besides names, clue kinds, most "is" clues, clue count range, reasoning range
const PLAN = [
  ["Easy", 3, [HOME[0]], SIMPLE, 1, [2, 2], [0, 99]],
  ["Easy", 3, [BAND[1]], ["not", "neither"], 0, [2, 3], [0, 99]],
  ["Easy", 4, [TRIP[1]], [...SIMPLE, "neither"], 1, [3, 4], [0, 99]],
  ["Easy", 3, [HOME[0], HOME[1]], SIMPLE, 2, [3, 4], [0, 99]],
  ["Easy", 3, [BAKE[1], BAKE[2]], [...SIMPLE, "neither"], 1, [3, 4], [0, 99]],
  ["Easy", 4, [RACE[0]], ["before", "not"], 0, [2, 4], [0, 99]],
  ["Easy", 3, [RACE[0], RACE[1]], ["is", "not", "before"], 1, [3, 4], [1, 99]],
  ["Easy", 3, [BAKE[0], BAKE[1]], ["is", "not", "before"], 1, [3, 4], [2, 99]],
  ["Easy", 4, [HOME[1], HOME[2]], [...BASIC, "is"], 2, [5, 6], [3, 99]],
  ["Easy", 4, [TRIP[0], TRIP[1]], ORDER, 2, [5, 6], [3, 99]],
  ["Medium", 4, [BAND[0], BAND[1]], ORDER, 1, [5, 7], [5, 7]],
  ["Medium", 4, [HOME[0], HOME[2]], [...BASIC, "is"], 1, [6, 8], [6, 8]],
  ["Medium", 4, [RACE[0], RACE[2]], ORDER, 1, [5, 7], [6, 8]],
  ["Medium", 4, [BAKE[0], BAKE[2]], [...ORDER, "next"], 1, [5, 7], [7, 9]],
  ["Medium", 4, [TRIP[0], TRIP[2]], [...ORDER, "next"], 1, [5, 7], [7, 10]],
  ["Medium", 5, [BAND[0], BAND[2]], [...ORDER, "next"], 2, [6, 9], [7, 9]],
  ["Medium", 5, [HOME[0], HOME[1]], [...BASIC, "is", "pair"], 2, [6, 8], [8, 10]],
  ["Medium", 5, [RACE[0], RACE[1]], FULL, 1, [6, 8], [9, 11]],
  ["Medium", 5, [BAKE[0], BAKE[1]], FULL, 1, [6, 8], [10, 12]],
  ["Medium", 4, TRIP, FULL, 1, [6, 8], [13, 16]],
  ["Hard", 5, [BAND[0], BAND[1]], FULL, 1, [5, 8], [11, 15]],
  ["Hard", 5, [TRIP[0], TRIP[1]], FULL, 0, [5, 8], [12, 15]],
  ["Hard", 4, RACE, FULL, 1, [6, 8], [16, 19]],
  ["Hard", 4, HOME, [...BASIC, "is", "pair"], 1, [6, 9], [17, 20]],
  ["Hard", 4, BAKE, FULL, 0, [6, 8], [18, 22]],
  ["Hard", 4, BAND, FULL, 0, [6, 8], [20, 25]],
  ["Hard", 5, TRIP, FULL, 1, [8, 10], [24, 28]],
  ["Hard", 5, RACE, FULL, 1, [8, 10], [28, 32]],
  ["Hard", 5, BAKE, FULL, 0, [8, 10], [31, 36]],
  ["Hard", 5, BAND, FULL, 0, [8, 11], [33, 45]],
];

let seed = 77;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = (list) => list[Math.floor(random() * list.length)];
function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// A random true clue of a random kind.
function trueClue(size, cats, truth, kinds) {
  const kind = pick(kinds);
  const spots = [...Array(size).keys()];
  const at = (cat, person) => CATEGORIES[cat].items[truth[cat][person]];
  const [p, q] = shuffle(spots);
  if (kind === "before" || kind === "next") {
    const order = cats.find((c) => CATEGORIES[c].before);
    const others = cats.filter((c) => c !== order);
    const gap = truth[order][q] - truth[order][p];
    if (kind === "next" ? gap !== 1 : gap < 1) return null;
    return [kind, order, at(pick(others), p), at(pick(others), q)];
  }
  const about = pick(cats.slice(1)); // never "the cat's owner is Maya"
  const from = pick(cats.filter((c) => c !== about));
  const others = shuffle(spots.filter((s) => s !== p)).map((s) => at(about, s));
  if (kind === "is") return [kind, at(from, p), at(about, p)];
  if (kind === "not") return [kind, at(from, p), others[0]];
  if (kind === "neither") return [kind, at(from, p), others[0], others[1]];
  if (kind === "either") return [kind, at(from, p), ...shuffle([at(about, p), others[0]])];
  const second = pick(cats.filter((c) => c !== about));
  return [kind, at(from, p), at(second, q), ...shuffle([at(about, p), at(about, q)])];
}

function attempt([tier, size, extra, kinds, mostIs, [fewest, most], [low, high]], names) {
  const cats = [names, ...extra];
  const spots = [...Array(size).keys()];
  const truth = Object.fromEntries(cats.map((c, i) => [c, i ? shuffle(spots) : spots]));
  const solve = (clues) => deduce(load({ size, cats, clues }));
  let clues = [];
  const seen = new Set();
  let direct = 0;
  for (let i = 0; i < 60 && clues.length < most + 12; i++) {
    const clue = trueClue(size, cats, truth, kinds);
    if (!clue || seen.has(clue.join())) continue;
    if (clue[0] === "is" && ++direct > mostIs) continue;
    seen.add(clue.join());
    clues.push(clue);
  }
  if (!solve(clues).solved) return null;
  for (const clue of shuffle(clues)) {
    const fewer = clues.filter((c) => c !== clue);
    if (solve(fewer).solved) clues = fewer;
  }
  if (clues.length < fewest || clues.length > most) return null;
  const { used } = solve(clues);
  const reasoning = used.match + used.clash;
  if (reasoning < low || reasoning > high) return null;
  if (size > 3 && new Set(clues.map((c) => c[0])).size < Math.min(3, kinds.length)) return null;
  return { line: `  { tier: "${tier}", size: ${size}, cats: ${JSON.stringify(cats)},\n    clues: ${JSON.stringify(clues).replaceAll("],[", "], [")} },`,
    note: `${tier} ${size}x${cats.length} clues ${clues.length} reasoning ${reasoning}` };
}

// Makes one level, chosen by number, so many can be made at the same time.
// Gives up after a while instead of running forever.
const [number, mode, seconds = 40] = globalThis.arguments ?? [];
const index = Number(number) - 1;
seed = 7919 * (index + 1);
const giveUpAt = Date.now() + seconds * 1000;
let made = null, tries = 0;
while (!made && Date.now() < giveUpAt) {
  tries++;
  made = attempt(PLAN[index], `names${(index % 4) + 1}`);
}
if (mode === "report") print(`${number}: ${made ? made.note : "NONE FOUND"} (${tries} tries)`);
else if (made) print(made.line);
else throw new Error(`No puzzle found for level ${number}`);
