// The rules of Water Sort, kept apart from the screen so the level maker can use them too.
// A tube's contents are a string of color letters from bottom to top, such as "abca".
// Its rule is null for an ordinary tube, or one of:
//   { only: "a" }   accepts color a and nothing else
//   { lock: "a" }   shut until color a is complete, then ordinary
//   { exit: true }  can be poured out of, never into
export const CAPACITY = 4;

// Splits a level into starting contents and rules.
export function load(level) {
  return {
    tubes: level.tubes.map((t) => (typeof t === "string" ? t : t.layers)),
    rules: level.tubes.map((t) => {
      if (typeof t === "string") return null;
      const { layers, ...rule } = t;
      return rule;
    }),
  };
}

const top = (tube) => tube[tube.length - 1];

// How many matching layers sit on top.
export function run(tube) {
  let n = 1;
  while (n < tube.length && tube[tube.length - 1 - n] === top(tube)) n++;
  return n;
}

export const isUniform = (tube) => tube.length > 0 && run(tube) === tube.length;
export const isComplete = (tube) => tube.length === CAPACITY && isUniform(tube);
export const isSolved = (tubes) => tubes.every((t) => !t || isComplete(t));
export const isLocked = (rules, tubes, i) =>
  !!rules[i]?.lock && !tubes.some((t) => t[0] === rules[i].lock && isComplete(t));

export const canPick = (rules, tubes, i) =>
  tubes[i].length > 0 && !isComplete(tubes[i]) && !isLocked(rules, tubes, i);

export function canPour(rules, tubes, from, to) {
  if (from === to || !canPick(rules, tubes, from)) return false;
  const color = top(tubes[from]), target = tubes[to], rule = rules[to];
  if (target.length >= CAPACITY || (target && top(target) !== color)) return false;
  if (rule?.exit || (rule?.only && rule.only !== color)) return false;
  return !isLocked(rules, tubes, to);
}

export function pour(tubes, from, to) {
  const n = Math.min(run(tubes[from]), CAPACITY - tubes[to].length);
  const next = [...tubes];
  next[to] += tubes[from].slice(-n);
  next[from] = tubes[from].slice(0, -n);
  return next;
}

// Every pour worth considering. Moving a single-color tube into an empty ordinary one achieves
// nothing (unless it empties a pour-out-only tube), and all empty ordinary tubes are alike.
export function usefulMoves(rules, tubes) {
  const plain = (i) => !rules[i]?.only && !rules[i]?.exit && !isLocked(rules, tubes, i);
  const firstEmpty = tubes.findIndex((t, i) => !t && plain(i));
  const out = [];
  for (let from = 0; from < tubes.length; from++) {
    for (let to = 0; to < tubes.length; to++) {
      if (!canPour(rules, tubes, from, to)) continue;
      if (!tubes[to] && plain(to)) {
        if (to !== firstEmpty || (isUniform(tubes[from]) && !rules[from]?.exit)) continue;
      }
      out.push([from, to]);
    }
  }
  return out;
}

// Blocks of color beyond one per color. A pour removes at most one, so this never
// overestimates the pours still needed.
function distance(tubes) {
  const colors = new Set();
  let blocks = 0;
  for (const tube of tubes) {
    for (let i = 0; i < tube.length; i++) {
      if (i === 0 || tube[i] !== tube[i - 1]) blocks++;
      colors.add(tube[i]);
    }
  }
  return blocks - colors.size;
}

// Searches for a solution. weight 1 finds the shortest; higher is faster but may be longer.
// Returns { moves } when solved, { moves: null } when impossible, or null if it gave up.
export function solve(rules, start, { weight = 1, limit = 200000 } = {}) {
  // Ordinary tubes can swap places without changing anything; special ones can't.
  const key = (tubes) =>
    tubes.filter((_, i) => !rules[i]).sort().join("|") + "/" + tubes.filter((_, i) => rules[i]).join("|");
  const best = new Map([[key(start), 0]]);
  const queues = []; // positions grouped by estimated total
  const add = (node) => {
    const at = node.steps + weight * distance(node.tubes);
    (queues[at] ??= []).push(node);
    return at;
  };
  add({ tubes: start, steps: 0, move: null, parent: null });
  let looked = 0;
  for (let q = 0; q < queues.length; q++) {
    while (queues[q]?.length) {
      const node = queues[q].pop();
      if (isSolved(node.tubes)) {
        const moves = [];
        for (let n = node; n.parent; n = n.parent) moves.unshift(n.move);
        return { moves };
      }
      if (node.steps > best.get(key(node.tubes))) continue;
      if (++looked > limit) return null;
      for (const move of usefulMoves(rules, node.tubes)) {
        const tubes = pour(node.tubes, ...move);
        const steps = node.steps + 1, k = key(tubes);
        if (best.has(k) && best.get(k) <= steps) continue;
        best.set(k, steps);
        // a higher weight can lower the estimate, so step back to it
        q = Math.min(q, add({ tubes, steps, move, parent: node }));
      }
    }
  }
  return { moves: null };
}
