// The rules of Domino Regions, kept apart from the screen so the level maker can use them too.
// A level has:
//   board: a drawing where each letter is a region and "." is outside the board
//   rules: what each region needs. "8" is a total, "<8" and ">8" compare the total,
//          "=" means all the same and "!" means all different. Regions left out are free.
//   pairs: optional totals for two neighboring squares, as [column, row, "across" or "down", total].
//          [1, 0, "across", 7] means the squares at column 1 and column 2 of the top row add up to 7.
//   dominoes: the pieces, such as "25" for 2 and 5. Every one must be used.
export function load(level) {
  const cells = [], at = new Map(), regions = [];
  const byLetter = new Map();
  level.board.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === ".") return;
    if (!byLetter.has(letter)) {
      const rule = level.rules[letter] ?? "";
      const kind = rule === "" ? "free" : /^\d/.test(rule) ? "sum" : rule[0];
      byLetter.set(letter, regions.length);
      regions.push({ letter, kind, total: Number(rule.replace(/\D/g, "")), cells: [] });
    }
    const region = byLetter.get(letter);
    at.set(`${x},${y}`, cells.length);
    regions[region].cells.push(cells.length);
    cells.push({ x, y, region });
  }));
  const near = cells.map(({ x, y }) =>
    [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => at.get(`${x + dx},${y + dy}`) ?? -1));
  const pairs = (level.pairs ?? []).map(([x, y, way, total]) => ({
    kind: "sum", total, x, y, way,
    cells: [at.get(`${x},${y}`), at.get(way === "across" ? `${x + 1},${y}` : `${x},${y + 1}`)],
  }));
  const groups = [...regions, ...pairs]; // everything with a rule to satisfy
  return {
    cells, near, regions, pairs, groups, at,
    touching: cells.map((_, c) => groups.filter((g) => g.cells.includes(c))),
    wide: Math.max(...level.board.map((r) => r.length)), high: level.board.length,
    dominoes: level.dominoes.map((d) => [Number(d[0]), Number(d[1])]),
  };
}

// Where each region's tab goes: an outside edge, top or bottom if possible, never sharing a gap with
// another tab. side counts right, down, left, up. Returns null if a region has nowhere for its tab.
export function tabs(p) {
  const step = [[1, 0], [0, 1], [-1, 0], [0, -1]], gaps = new Set();
  const spots = p.regions.map((region) => {
    if (region.kind === "free") return "none";
    const cells = [...region.cells].sort((a, b) => p.cells[a].y - p.cells[b].y || p.cells[a].x - p.cells[b].x);
    for (const side of [3, 1, 0, 2]) {
      for (const c of cells) {
        const { x, y } = p.cells[c], gap = `${x + step[side][0]},${y + step[side][1]}`;
        if (p.near[c][side] >= 0 || gaps.has(gap)) continue;
        gaps.add(gap);
        return { x, y, side };
      }
    }
    return null;
  });
  return spots.includes(null) ? null : spots;
}

// Could this region still be completed? left is every unused half, smallest first.
function hopeful(region, values, left) {
  let total = 0, empty = 0;
  const seen = [];
  for (const c of region.cells) {
    if (values[c] < 0) empty++;
    else { total += values[c]; seen.push(values[c]); }
  }
  const least = () => { let n = total; for (let i = 0; i < empty; i++) n += left[i]; return n; };
  const most = () => { let n = total; for (let i = 0; i < empty; i++) n += left[left.length - 1 - i]; return n; };
  switch (region.kind) {
    case "sum": return least() <= region.total && most() >= region.total;
    case "<": return least() < region.total;
    case ">": return most() > region.total;
    case "!": return new Set(seen).size === seen.length;
    case "=": {
      const enough = (v) => left.filter((n) => n === v).length >= empty;
      if (seen.length) return seen.every((v) => v === seen[0]) && enough(seen[0]);
      return left.some(enough);
    }
    default: return true;
  }
}

export function satisfied(region, values) {
  return region.cells.every((c) => values[c] >= 0) && hopeful(region, values, []);
}

// Every way to put down an unused domino without making a region impossible.
// placed[i] is [cell of first half, cell of second half], or null.
export function options(p, values, placed) {
  const out = [];
  const halves = p.dominoes.filter((_, i) => !placed[i]).flat().sort((a, b) => a - b);
  p.dominoes.forEach(([a, b], i) => {
    if (placed[i]) return;
    const left = [...halves];
    left.splice(left.indexOf(a), 1);
    left.splice(left.indexOf(b), 1);
    for (let c = 0; c < p.cells.length; c++) {
      if (values[c] >= 0) continue;
      for (const d of p.near[c]) {
        if (d < 0 || values[d] >= 0 || (a === b && d < c)) continue;
        values[c] = a;
        values[d] = b;
        if (p.touching[c].every((g) => hopeful(g, values, left)) && p.touching[d].every((g) => hopeful(g, values, left))) {
          out.push({ domino: i, cells: [c, d] });
        }
        values[c] = values[d] = -1;
      }
    }
  });
  return out;
}

// The square or domino with the fewest possibilities: where a careful person would look next.
export function tightest(p, values, placed, list = options(p, values, placed)) {
  let best = null;
  const consider = (choices) => { if (!best || choices.length < best.length) best = choices; };
  for (let c = 0; c < p.cells.length; c++) {
    if (values[c] < 0) consider(list.filter((o) => o.cells.includes(c)));
  }
  p.dominoes.forEach((_, i) => { if (!placed[i]) consider(list.filter((o) => o.domino === i)); });
  return best;
}

// Finds solutions, stopping after `enough`. deadEnds counts how often a possibility had to be
// tried and ruled out, which is a fair measure of how far ahead a person must think.
export function solve(p, { enough = 2, patience = Infinity } = {}) {
  const values = Array(p.cells.length).fill(-1), placed = Array(p.dominoes.length).fill(null);
  const found = [];
  let deadEnds = 0;
  (function step() {
    if (found.length >= enough || deadEnds > patience) return;
    const choices = tightest(p, values, placed);
    if (!choices) {
      if (p.groups.every((g) => satisfied(g, values))) found.push(placed.map((x) => [...x]));
      return;
    }
    if (!choices.length) { deadEnds++; return; }
    for (const { domino, cells: [c, d] } of choices) {
      [values[c], values[d]] = p.dominoes[domino];
      placed[domino] = [c, d];
      step();
      values[c] = values[d] = -1;
      placed[domino] = null;
    }
  })();
  return { found, deadEnds, gaveUp: deadEnds > patience };
}
