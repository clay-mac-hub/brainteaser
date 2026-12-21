// Makes one Truth and Lies level, chosen by number. Run them all with: sh tools/make_truth_and_lies_levels.sh
// Every level has exactly one answer, found by supposing one thing at a time. Difficulty is how
// long those lines of thought are, and which kinds of statement appear.
import { solutions, reason, fits } from "../js/games/truth-and-lies-rules.js";

const SIMPLE = ["is", "both", "either"], PAIRS = ["same", "differ"], COUNTS = ["exactly", "least", "odd"];
// tier, people, kinds that can appear, kinds that must (one of), least and most work, joker
const PLAN = [
  ["Easy", 2, ["both", "either"], [], 1, 4], ["Easy", 2, PAIRS.concat("both", "either"), PAIRS, 1, 5],
  ["Easy", 3, ["is", "both"], ["both"], 3, 6], ["Easy", 3, SIMPLE, ["either"], 4, 7],
  ["Easy", 3, SIMPLE.concat(PAIRS), PAIRS, 4, 7], ["Easy", 3, SIMPLE.concat("exactly"), ["exactly"], 5, 8],
  ["Easy", 3, SIMPLE.concat(PAIRS, "exactly"), ["exactly"], 5, 8], ["Easy", 3, SIMPLE.concat(PAIRS, COUNTS), ["least"], 5, 8],
  ["Easy", 4, SIMPLE.concat(PAIRS), PAIRS, 7, 9], ["Easy", 4, SIMPLE.concat(PAIRS, COUNTS), COUNTS, 8, 10],
  ["Medium", 3, ["is", "either", "would"], ["would"], 5, 9], ["Medium", 3, SIMPLE.concat(PAIRS, "would"), ["would"], 5, 10],
  ["Medium", 4, SIMPLE.concat(PAIRS, COUNTS), ["odd"], 9, 11], ["Medium", 4, SIMPLE.concat(PAIRS, "would"), ["would"], 9, 12],
  ["Medium", 4, SIMPLE.concat(PAIRS, COUNTS, "would"), ["would"], 10, 13], ["Medium", 4, SIMPLE.concat(PAIRS, COUNTS, "would"), ["would"], 10, 14],
  ["Medium", 5, SIMPLE.concat(PAIRS, COUNTS), COUNTS, 12, 15], ["Medium", 5, SIMPLE.concat(PAIRS, COUNTS, "would"), ["would"], 13, 16],
  ["Medium", 5, SIMPLE.concat(PAIRS, COUNTS, "would"), ["would"], 14, 18], ["Medium", 5, SIMPLE.concat(PAIRS, COUNTS, "would"), ["would"], 15, 20],
  ["Hard", 3, ["is", "not", "both"], ["is"], 6, 14, true], ["Hard", 3, SIMPLE.concat("not"), ["either"], 9, 16, true],
  ["Hard", 4, SIMPLE.concat("not"), SIMPLE, 14, 20, true], ["Hard", 4, SIMPLE.concat("not", "exactly"), ["exactly"], 16, 22, true],
  ["Hard", 4, SIMPLE.concat("not", COUNTS), COUNTS, 19, 26, true], ["Hard", 4, SIMPLE.concat("not", COUNTS), COUNTS, 22, 30, true],
  ["Hard", 5, SIMPLE.concat("not"), SIMPLE, 24, 32, true], ["Hard", 5, SIMPLE.concat("not", COUNTS), COUNTS, 27, 36, true],
  ["Hard", 5, SIMPLE.concat("not", COUNTS), COUNTS, 31, 42, true], ["Hard", 5, SIMPLE.concat("not", COUNTS), COUNTS, 36, 60, true],
];

let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n) => Math.floor(random() * n);
const pick = (list) => list[below(list.length)];

function statement(kind, i, people, joker) {
  const others = Array.from({ length: people }, (_, k) => k).filter((k) => k !== i);
  const role = pick(joker ? ["T", "L", "J"] : ["T", "L", "L"]);
  const plain = pick(["T", "L", "L"]);
  const a = pick(others), b = pick([...others.filter((k) => k !== a), i]);
  switch (kind) {
    case "is": return ["is", joker && random() < 0.2 ? i : a, role];
    case "not": return ["not", random() < 0.3 ? i : a, "J"];
    case "both": case "either": return [kind, a, b, plain];
    case "same": case "differ": return [kind, a, b];
    case "would": return ["would", a, b, plain];
    case "exactly": return ["exactly", 1 + below(people - 1), plain];
    case "least": return ["least", 2 + below(people - 2), plain];
    case "odd": return ["odd", plain];
  }
}

function attempt([tier, people, kinds, must, low, high, joker]) {
  const roles = Array.from({ length: people }, () => pick(["T", "L"]));
  if (joker) roles[below(people)] = "J";
  if (!roles.includes("L") || !roles.includes("T")) return null;
  const level = { says: [] };
  if (joker) level.joker = true;
  for (let i = 0; i < people; i++) {
    let s, tries = 0;
    do {
      s = statement(pick(kinds), i, people, joker);
      level.says[i] = s;
    } while (!fits(level, i, roles) && ++tries < 30);
    if (tries >= 30) return null;
  }
  const used = level.says.map((s) => s[0]);
  if (must.length && !must.some((k) => used.includes(k))) return null;
  if (new Set(used).size < Math.min(people - 1, kinds.length, 4)) return null;
  // Nobody repeats somebody else, and nobody is left out of the talk.
  if (new Set(level.says.map((s) => s.join())).size < people) return null;
  if (solutions(level).length !== 1) return null;
  const thought = reason(level);
  if (!thought || thought.work < low || thought.work > high) return null;
  // Every statement has to matter: without it there would be more than one answer.
  if (people > 2) {
    const without = (i) => ({ ...level, says: level.says.map((s, k) => (k === i ? null : s)) });
    if (level.says.some((_, i) => solutions(without(i)).length === 1)) return null;
  }
  return { line: `  { tier: "${tier}", ${joker ? "joker: true, " : ""}says: ${JSON.stringify(level.says)} }, // work ${thought.work}`,
    note: `${tier} people ${people} work ${thought.work} longest ${thought.longest} what-ifs ${thought.supposed} ${thought.roles.join("")} ${JSON.stringify(level.says)}` };
}

const [number, mode, seconds = 30] = globalThis.arguments ?? [];
const index = Number(number) - 1;
seed = 4001 * (index + 1);
const endAt = Date.now() + seconds * 1000;
let made = null, tries = 0;
while (!made && Date.now() < endAt) { tries++; made = attempt(PLAN[index]); }
if (mode === "report") print(`${number}: ${made ? made.note : "NONE FOUND " + PLAN[index].join(" ")} (${tries} tries)`);
else if (made) print(made.line);
else throw new Error(`No level found for ${number}`);
