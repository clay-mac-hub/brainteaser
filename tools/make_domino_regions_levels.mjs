// Makes one Domino Regions level, chosen by number. Run them all with: sh tools/make_domino_regions_levels.sh
// Every level has exactly one solution. Difficulty is how many possibilities have to be ruled out,
// not how many dominoes there are. Hard levels are made by loosening the rules of a solvable
// board one at a time, keeping each change that leaves a single solution and more to think about.
import { load, solve, tabs } from "../js/games/domino-regions-rules.js";

// tier, dominoes, kinds of rule, fewest and most dead ends
const ALL = ["sum", "sum", "=", "<", ">", "!"];
const PLAN = [
  ["Easy", 2, ["sum"], 0, 1], ["Easy", 3, ["sum"], 0, 1], ["Easy", 3, ["sum", "="], 0, 1], ["Easy", 4, ["sum", "="], 0, 2],
  ["Easy", 4, ["sum", "<"], 0, 3], ["Easy", 4, ["sum", "=", ">"], 1, 3], ["Easy", 4, ["sum", "!"], 1, 4],
  ["Easy", 5, ["sum", "=", "!"], 1, 4], ["Easy", 5, ["sum", "=", "<", ">"], 2, 5], ["Easy", 5, ALL, 3, 6],
  ["Medium", 5, ALL, 5, 7], ["Medium", 5, ALL, 6, 8], ["Medium", 6, ALL, 7, 10], ["Medium", 5, ALL, 8, 11],
  ["Medium", 6, ALL, 9, 12], ["Medium", 6, ALL, 10, 14], ["Medium", 7, ALL, 11, 15], ["Medium", 6, ALL, 12, 16],
  ["Medium", 7, ALL, 13, 18], ["Medium", 6, ALL, 15, 20],
  ["Hard", 7, ALL, 15, 21], ["Hard", 6, ALL, 17, 24], ["Hard", 7, ALL, 18, 26], ["Hard", 6, ALL, 20, 28],
  ["Hard", 7, ALL, 21, 30], ["Hard", 6, ALL, 24, 34], ["Hard", 7, ALL, 25, 37], ["Hard", 6, ALL, 28, 42],
  ["Hard", 7, ALL, 30, 48], ["Hard", 7, ALL, 35, 70],
];

// How many pair totals a level has. Every one of them is needed to reach a single solution.
const PAIRS = { 6: 1, 9: 1, 11: 1, 13: 2, 15: 2, 17: 2, 19: 2, 20: 2, 22: 2, 24: 2, 26: 2, 27: 3, 29: 3, 30: 3 };

let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n) => Math.floor(random() * n);
const pick = (list) => list[below(list.length)];
const SIDES = [[1, 0], [0, 1], [-1, 0], [0, -1]];

// Grows a board one domino at a time, so it can always be filled.
function shape(count) {
  const taken = new Map([["0,0", 0], ["1,0", 0]]);
  const pairs = [[[0, 0], [1, 0]]];
  while (pairs.length < count) {
    const [x, y] = pick([...taken.keys()]).split(",").map(Number);
    const [dx, dy] = pick(SIDES), [ex, ey] = pick(SIDES);
    const a = [x + dx, y + dy], b = [a[0] + ex, a[1] + ey];
    if (taken.has(a.join()) || taken.has(b.join())) continue;
    taken.set(a.join(), pairs.length);
    taken.set(b.join(), pairs.length);
    pairs.push([a, b]);
  }
  const xs = pairs.flat().map(([x]) => x), ys = pairs.flat().map(([, y]) => y);
  const left = Math.min(...xs), top = Math.min(...ys);
  if (Math.max(...xs) - left > 5 || Math.max(...ys) - top > 4) return null;
  return pairs.map((pair) => pair.map(([x, y]) => [x - left, y - top]));
}

function attempt([tier, count, kinds, low, high], pairTotals) {
  const pairs = shape(count);
  if (!pairs) return null;
  const cells = pairs.flat().map((c) => c.join());
  const region = new Map(), groups = [];
  for (const cell of [...cells].sort(() => random() - 0.5)) {
    if (region.has(cell)) continue;
    const goal = pick([1, 2, 2, 3, 3, 4]);
    const group = [cell];
    region.set(cell, groups.length);
    while (group.length < goal) {
      const next = group.flatMap((c) => {
        const [x, y] = c.split(",").map(Number);
        return SIDES.map(([dx, dy]) => `${x + dx},${y + dy}`);
      }).filter((c) => cells.includes(c) && !region.has(c));
      if (!next.length) break;
      const c = pick(next);
      region.set(c, groups.length);
      group.push(c);
    }
    groups.push(group);
  }
  // Choose each region's rule first, then numbers that obey it.
  const value = new Map(), rules = {}, used = new Set();
  let free = 0;
  groups.forEach((group, i) => {
    const letter = String.fromCharCode(97 + i);
    let kind = pick(kinds);
    if (group.length === 1 && (kind === "=" || kind === "!")) kind = "sum";
    if (group.length === 1 && random() < 0.35 && count > 3) kind = "free";
    if (kind === "=") {
      const v = below(7);
      group.forEach((c) => value.set(c, v));
    } else if (kind === "!") {
      const bag = [0, 1, 2, 3, 4, 5, 6].sort(() => random() - 0.5);
      group.forEach((c, k) => value.set(c, bag[k]));
    } else group.forEach((c) => value.set(c, below(7)));
    const total = group.reduce((n, c) => n + value.get(c), 0);
    if (kind === "sum") rules[letter] = String(total);
    if (kind === "<") rules[letter] = `<${total + 1 + below(2)}`;
    if (kind === ">") { if (total < 1) return; rules[letter] = `>${Math.max(0, total - 1 - below(2))}`; }
    if (kind === "=" || kind === "!") rules[letter] = kind;
    if (kind === "free") free++;
    else used.add(kind);
  });
  if (free > 2 || used.size < Math.min(new Set(kinds).size, count > 5 ? 4 : count > 3 ? 2 : 1)) return null;
  const dominoes = pairs.map((pair) => pair.map((c) => value.get(c.join())).sort().join(""));
  if (new Set(dominoes).size < count) return null;
  dominoes.sort();
  const wide = Math.max(...cells.map((c) => +c.split(",")[0])) + 1, tall = Math.max(...cells.map((c) => +c.split(",")[1])) + 1;
  const board = Array.from({ length: tall }, (_, y) =>
    Array.from({ length: wide }, (_, x) => (region.has(`${x},${y}`) ? String.fromCharCode(97 + region.get(`${x},${y}`)) : ".")).join(""));
  let level = { board, rules, dominoes };
  if (pairTotals) {
    // Neighbors in different regions, so a pair total ties two regions together.
    const between = [...region.keys()].flatMap((c) => {
      const [x, y] = c.split(",").map(Number);
      return [["across", `${x + 1},${y}`], ["down", `${x},${y + 1}`]]
        .filter(([, d]) => region.has(d) && region.get(d) !== region.get(c))
        .map(([way, d]) => [x, y, way, value.get(c) + value.get(d)]);
    }).sort(() => random() - 0.5);
    if (between.length < pairTotals) return null;
    level.pairs = between.slice(0, pairTotals);
    // Give up a region's rule for each pair, so the pairs have work to do.
    const loose = Object.keys(rules).sort(() => random() - 0.5).slice(0, Math.min(pairTotals, 2));
    level.rules = Object.fromEntries(Object.entries(rules).filter(([k]) => !loose.includes(k)));
  }
  if (!tabs(load(level))) return null;
  const rate = (l) => {
    const { found, deadEnds, gaveUp } = solve(load(l), { enough: 2, patience: high });
    return gaveUp || found.length !== 1 ? -1 : deadEnds;
  };
  let score = rate(level);
  if (score < 0) return null;
  const total = (letter) => groups[letter.charCodeAt(0) - 97].reduce((n, c) => n + value.get(c), 0);
  for (let misses = 0; score < low && misses < 25; ) {
    const letter = pick(Object.keys(level.rules));
    const now = level.rules[letter], sum = total(letter), looser = { ...level.rules };
    if (now === "=" || now === "!") { misses++; continue; }
    const choice = below(5);
    if (choice === 0) delete looser[letter];
    else if (choice < 3) looser[letter] = `<${sum + 1 + below(3)}`;
    else if (sum > 1) looser[letter] = `>${Math.max(1, sum - 1 - below(3))}`;
    const kindsLeft = new Set(Object.values(looser).map((x) => (/^\d/.test(x) ? "sum" : x[0])));
    const next = { ...level, rules: looser };
    const nextScore = groups.length - Object.keys(looser).length > (pairTotals ? 3 : 2) || kindsLeft.size < 3 ? -1 : rate(next);
    if (nextScore > score) { level = next; score = nextScore; misses = 0; }
    else misses++;
  }
  // Without any one of its pair totals, a level must have more than one solution.
  if (level.pairs?.some((_, i) => solve(load({ ...level, pairs: level.pairs.filter((_, k) => k !== i) }), { enough: 2, patience: 5000 }).found.length < 2)) return null;
  return {
    score, fits: score >= low,
    line: `  { tier: "${tier}", board: ${JSON.stringify(level.board)}, rules: ${JSON.stringify(level.rules)},\n    ${level.pairs ? `pairs: ${JSON.stringify(level.pairs)}, ` : ""}dominoes: ${JSON.stringify(level.dominoes)} }, // dead ends ${score}`,
    note: `${tier} dominoes ${count} regions ${groups.length} pairs ${JSON.stringify(level.pairs ?? [])} rules ${JSON.stringify(level.rules)} dead ends ${score}` };
}

const [number, mode, seconds = 40, extra = 0] = globalThis.arguments ?? [];
const index = Number(number) - 1;
seed = 3001 * (index + 1) + 7717 * Number(extra); // extra tries a different set of boards
const endAt = Date.now() + seconds * 1000;
let made = null, tries = 0;
while (!made?.fits && Date.now() < endAt) {
  tries++;
  const next = attempt(PLAN[index], PAIRS[index + 1] ?? 0);
  if (next && (!made || next.score > made.score)) made = next;
}
if (mode === "report") print(`${number}: ${made?.fits ? "" : "TOO EASY "}${made?.note} (${tries} tries, wanted ${PLAN[index].slice(3)})`);
else if (made?.fits) print(made.line);
else throw new Error(`No level found for ${number}`);
