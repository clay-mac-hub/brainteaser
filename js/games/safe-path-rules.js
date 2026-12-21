// The rules of Safe Path, kept apart from the screen so the level maker can use them too.
// A board is a list of rows, one letter per square:
//   "*"  a mine
//   "."  safe. Opens to show how many mines touch it, diagonals included
//   "+"  the same, and also shows whether those mines are side by side or split up
//   "?"  safe, but shows no number
//   "o" and "O" are "." and "+" squares that are already open at the start
const RING = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]; // clockwise

export function load(rows) {
  const size = rows.length, marks = rows.join("");
  const ring = [...marks].map((_, i) => RING.map(([dx, dy]) => {
    const x = (i % size) + dx, y = Math.floor(i / size) + dy;
    return x < 0 || y < 0 || x >= size || y >= size ? -1 : y * size + x;
  }));
  const near = ring.map((r) => r.filter((c) => c >= 0));
  const mine = [...marks].map((m) => m === "*");
  const count = near.map((cells) => cells.filter((c) => mine[c]).length);
  // "together" means the mines form one unbroken run around the square.
  const shape = [...marks].map((m, i) =>
    (m === "+" || m === "O") && count[i] > 1 ? (runs(ring[i], (c) => mine[c]) === 1 ? "together" : "split") : "");
  return {
    size, ring, near, mine, count, shape,
    blank: [...marks].map((m) => m === "?"),
    given: [...marks].flatMap((m, i) => (m === "o" || m === "O" ? [i] : [])),
    mines: mine.filter(Boolean).length,
  };
}

function runs(ring, isMine) {
  let n = 0;
  ring.forEach((c, k) => {
    const before = ring[(k + 7) % 8];
    if (c >= 0 && isMine(c) && !(before >= 0 && isMine(before))) n++;
  });
  return n || (ring.some((c) => c >= 0 && isMine(c)) ? 1 : 0);
}

// What the player can see: 0 unopened, 1 open, 2 known to be a mine.
export function begin(p) {
  const seen = p.mine.map(() => 0);
  p.given.forEach((i) => open(p, seen, i));
  return seen;
}

// Opens a safe square. A square with no mines around it opens its neighbors too.
export function open(p, seen, i) {
  if (seen[i]) return;
  seen[i] = 1;
  if (!p.blank[i] && p.count[i] === 0) p.near[i].forEach((c) => open(p, seen, c));
}

// Everything a group of clues proves when taken together. With useTotal, the number of mines
// left on the board counts as one more clue. Returns { safe, mines }, or null if nothing new.
function prove(p, seen, clues, useTotal) {
  const cells = [...new Set(clues.flatMap((i) => p.near[i].filter((c) => !seen[c])))];
  if (cells.length > 20) return null;
  const at = new Map(cells.map((c, k) => [c, k]));
  const facts = clues.map((i) => {
    const open = p.near[i].filter((c) => !seen[c]).map((c) => at.get(c));
    return {
      i, last: Math.max(...open), left: open.length,
      need: p.count[i] - p.near[i].filter((c) => seen[c] === 2).length,
    };
  });
  const touching = cells.map((c) => facts.filter((f) => p.near[f.i].includes(c)));
  const hidden = seen.reduce((n, s) => n + (s === 0), 0);
  const others = hidden - cells.length;
  const minesLeft = p.mines - seen.reduce((n, s) => n + (s === 2), 0);
  const value = cells.map(() => false);
  let always = -1, ever = 0, least = Infinity, most = -Infinity, bits = 0, used = 0;
  (function next(k) {
    if (always === 0 && ever === 2 ** cells.length - 1 && !useTotal) return; // nothing left to learn
    if (k === cells.length) {
      const rest = minesLeft - used;
      if (useTotal && (rest < 0 || rest > others)) return;
      always &= bits;
      ever |= bits;
      least = Math.min(least, rest);
      most = Math.max(most, rest);
      return;
    }
    for (const v of [false, true]) {
      value[k] = v;
      let fine = true;
      for (const f of touching[k]) {
        f.left--;
        if (v) f.need--;
        if (f.need < 0 || f.need > f.left) fine = false;
        else if (f.last === k && p.shape[f.i]) {
          const one = runs(p.ring[f.i], (c) => (seen[c] ? seen[c] === 2 : value[at.get(c)])) === 1;
          if (one !== (p.shape[f.i] === "together")) fine = false;
        }
      }
      if (v) { bits |= 1 << k; used++; }
      if (fine) next(k + 1);
      if (v) { bits &= ~(1 << k); used--; }
      for (const f of touching[k]) { f.left++; if (v) f.need++; }
    }
  })(0);
  const safe = cells.filter((_, k) => !(ever & (1 << k)));
  const mines = cells.filter((_, k) => always & (1 << k));
  if (useTotal && others > 0) {
    const rest = seen.flatMap((s, c) => (s === 0 && !at.has(c) ? [c] : []));
    if (most === 0) safe.push(...rest);
    if (least === others) mines.push(...rest);
  }
  return safe.length || mines.length ? { safe, mines } : null;
}

// The next deduction, using as few clues at once as possible (up to `most`).
// Returns { clues, total: whether the mine count was needed, size, safe, mines }.
export function deduce(p, seen, most = 4) {
  const clues = seen.flatMap((s, i) => (s === 1 && !p.blank[i] && p.near[i].some((c) => !seen[c]) ? [i] : []));
  const hidden = seen.filter((s) => !s).length;
  let groups = clues.map((i) => [i]);
  let smaller = [[]];
  for (let size = 1; size <= most; size++) {
    let best = null;
    const consider = (group, total) => {
      const found = prove(p, seen, group, total);
      if (found && (!best || (found.safe.length > 0 && !best.safe.length))) best = { clues: group, total, size, ...found };
    };
    for (const g of groups) { consider(g, false); if (best?.safe.length) return best; }
    if (hidden <= 12) for (const g of smaller) { consider(g, true); if (best?.safe.length) return best; }
    if (best) return best;
    if (size === most) break;
    // Add one more clue that shares an unopened square.
    const keys = new Set(), bigger = [];
    for (const g of groups) {
      for (const i of clues) {
        if (g.includes(i) || !g.some((j) => p.near[j].some((c) => !seen[c] && p.near[i].includes(c)))) continue;
        const next = [...g, i].sort((a, b) => a - b), key = next.join();
        if (!keys.has(key)) { keys.add(key); bigger.push(next); }
      }
    }
    smaller = groups;
    groups = bigger;
  }
  return null;
}

// Clears a board by reasoning only. work grows with every deduction that needs several clues at once.
export function clear(p, most = 4) {
  const seen = begin(p);
  const steps = [0, 0, 0, 0, 0];
  let work = 0, totals = 0;
  while (seen.some((s, i) => !s && !p.mine[i])) {
    const found = deduce(p, seen, most);
    if (!found) return { stuck: true, seen, steps, work, totals };
    found.mines.forEach((c) => { seen[c] = 2; });
    found.safe.forEach((c) => open(p, seen, c));
    steps[found.size]++;
    work += (found.size - 1) ** 2;
    if (found.total) totals++;
  }
  return { stuck: false, seen, steps, work, totals };
}
