// The rules of Sliding Blocks, kept apart from the screen so the level maker can use them too.
// A level is a drawing: "." is empty, "#" is a fixed wall, and each letter is a block.
// Block A slides sideways and must reach the right edge.
export const SIZE = 6;

export function load(rows) {
  const spots = new Map();
  const walls = [];
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === "#") walls.push(y * SIZE + x);
    else if (c !== ".") spots.set(c, [...(spots.get(c) ?? []), [x, y]]);
  }));
  const blocks = [...spots.keys()].sort().map((name) => {
    const [[x, y], [, y2]] = spots.get(name);
    const across = y === y2;
    return { name, across, line: across ? y : x, start: across ? x : y, length: spots.get(name).length };
  });
  return { blocks, walls, start: blocks.map((b) => b.start) };
}

const cell = (block, at) => (block.across ? block.line * SIZE + at : at * SIZE + block.line);

function filled(puzzle, places) {
  const full = new Uint8Array(SIZE * SIZE);
  for (const w of puzzle.walls) full[w] = 1;
  puzzle.blocks.forEach((b, i) => {
    for (let k = 0; k < b.length; k++) full[cell(b, places[i] + k)] = 1;
  });
  return full;
}

// How far block i can go: [lowest, highest] place.
export function reach(puzzle, places, i, full = filled(puzzle, places)) {
  const b = puzzle.blocks[i];
  let low = places[i], high = places[i];
  while (low > 0 && !full[cell(b, low - 1)]) low--;
  while (high + b.length < SIZE && !full[cell(b, high + b.length)]) high++;
  return [low, high];
}

export const isSolved = (puzzle, places) => places[0] === SIZE - puzzle.blocks[0].length;

// Every position one slide away. A slide of any distance is one move.
export function slides(puzzle, places) {
  const full = filled(puzzle, places);
  const out = [];
  puzzle.blocks.forEach((_, i) => {
    const [low, high] = reach(puzzle, places, i, full);
    for (let to = low; to <= high; to++) if (to !== places[i]) out.push({ block: i, to });
  });
  return out;
}

export const after = (places, { block, to }) => places.map((at, i) => (i === block ? to : at));
export const keyOf = (places) => places.reduce((n, at) => n * SIZE + at, 0);

// The shortest list of slides that frees block A, or null if there isn't one.
export function solve(puzzle, start) {
  const seen = new Set([keyOf(start)]);
  let level = [{ places: start, move: null, parent: null }];
  while (level.length) {
    const next = [];
    for (const node of level) {
      if (isSolved(puzzle, node.places)) {
        const moves = [];
        for (let n = node; n.parent; n = n.parent) moves.unshift(n.move);
        return moves;
      }
      for (const move of slides(puzzle, node.places)) {
        const places = after(node.places, move), k = keyOf(places);
        if (seen.has(k)) continue;
        seen.add(k);
        next.push({ places, move, parent: node });
      }
    }
    level = next;
  }
  return null;
}
