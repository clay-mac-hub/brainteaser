// The rules of Water Sort, kept apart from the screen so the level maker can use them too.
// A tube is a string of color letters from bottom to top, such as "abca". Empty is "".
export const CAPACITY = 4;

const top = (tube) => tube[tube.length - 1];

// How many matching layers sit on top.
function run(tube) {
  let n = 1;
  while (n < tube.length && tube[tube.length - 1 - n] === top(tube)) n++;
  return n;
}

export const isUniform = (tube) => tube.length > 0 && run(tube) === tube.length;
export const isComplete = (tube) => tube.length === CAPACITY && isUniform(tube);
export const isSolved = (tubes) => tubes.every((t) => !t || isComplete(t));

export function canPour(tubes, from, to) {
  const a = tubes[from], b = tubes[to];
  return from !== to && a.length > 0 && !isComplete(a) && b.length < CAPACITY && (!b || top(a) === top(b));
}

export function pour(tubes, from, to) {
  const n = Math.min(run(tubes[from]), CAPACITY - tubes[to].length);
  const next = [...tubes];
  next[to] += tubes[from].slice(-n);
  next[from] = tubes[from].slice(0, -n);
  return next;
}

// Every pour worth considering. Moving a single-color tube into an empty one achieves nothing,
// and all empty tubes are alike, so only the first counts.
export function usefulMoves(tubes) {
  const firstEmpty = tubes.indexOf("");
  const out = [];
  for (let from = 0; from < tubes.length; from++) {
    for (let to = 0; to < tubes.length; to++) {
      if (!canPour(tubes, from, to)) continue;
      if (!tubes[to] && (to !== firstEmpty || isUniform(tubes[from]))) continue;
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
export function solve(start, { weight = 1, limit = 200000 } = {}) {
  const key = (tubes) => [...tubes].sort().join("|");
  const best = new Map([[key(start), 0]]);
  const queues = []; // nodes grouped by estimated total
  const add = (node) => {
    const h = distance(node.tubes);
    (queues[node.steps + weight * h] ??= []).push(node);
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
      for (const move of usefulMoves(node.tubes)) {
        const tubes = pour(node.tubes, ...move);
        const steps = node.steps + 1, k = key(tubes);
        if (best.has(k) && best.get(k) <= steps) continue;
        best.set(k, steps);
        add({ tubes, steps, move, parent: node });
        // a higher weight can lower the estimate, so step back to it
        const at = steps + weight * distance(tubes);
        if (at < q) q = at;
      }
    }
  }
  return { moves: null };
}
