// Makes one Sliding Blocks level, chosen by number. Run them all with: sh tools/make_sliding_blocks_levels.sh
//
// Difficulty comes from detours: blocks that must move, and later move again. The "direct player"
// frees block A by always shifting whatever is in its way and never plans; harder levels beat it.
import { SIZE, load, slides, after, keyOf, isSolved, solve } from "../js/games/sliding-blocks-rules.js";

// tier, walls, fewest and most moves, fewest detours, direct player's highest win %
const PLAN = [
  ["Easy", 0, 2, 2, 0, 100], ["Easy", 0, 3, 3, 0, 100], ["Easy", 0, 4, 4, 0, 100], ["Easy", 0, 5, 5, 0, 100],
  ["Easy", 0, 6, 6, 1, 80], ["Easy", 0, 7, 7, 1, 60], ["Easy", 0, 8, 8, 1, 50], ["Easy", 0, 9, 9, 2, 40],
  ["Easy", 0, 10, 10, 2, 30], ["Easy", 0, 11, 11, 3, 25],
  ["Medium", 1, 7, 8, 2, 40], ["Medium", 1, 10, 10, 3, 20], ["Medium", 2, 11, 11, 3, 15], ["Medium", 0, 12, 13, 4, 15],
  ["Medium", 1, 13, 13, 4, 10], ["Medium", 2, 14, 14, 5, 10], ["Medium", 0, 15, 15, 5, 10], ["Medium", 1, 16, 16, 6, 8],
  ["Medium", 2, 16, 17, 6, 8], ["Medium", 0, 17, 18, 7, 6],
  ["Hard", 1, 18, 18, 7, 5], ["Hard", 0, 19, 19, 8, 5], ["Hard", 2, 17, 20, 8, 5], ["Hard", 1, 18, 21, 9, 4],
  ["Hard", 0, 19, 22, 9, 4], ["Hard", 2, 16, 21, 8, 3], ["Hard", 1, 18, 22, 9, 3], ["Hard", 0, 20, 23, 10, 3],
  ["Hard", 1, 19, 24, 10, 2], ["Hard", 0, 20, 27, 10, 2],
];
const ROW = 2; // where block A sits

let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n) => Math.floor(random() * n);

function randomRows(walls) {
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill("."));
  const x0 = below(3);
  grid[ROW][x0] = grid[ROW][x0 + 1] = "A";
  for (let w = 0; w < walls; ) {
    const x = below(SIZE), y = below(SIZE);
    if (y === ROW || grid[y][x] !== ".") continue;
    grid[y][x] = "#";
    w++;
  }
  const goal = 7 + below(6);
  let count = 1;
  for (let tries = 0; tries < 80 && count < goal; tries++) {
    const across = random() < 0.45, length = random() < 0.68 ? 2 : 3;
    const x = below(across ? SIZE - length + 1 : SIZE), y = below(across ? SIZE : SIZE - length + 1);
    if (across && y === ROW) continue; // could never get out of A's way
    const cells = Array.from({ length }, (_, k) => (across ? [x + k, y] : [x, y + k]));
    if (cells.some(([cx, cy]) => grid[cy][cx] !== ".")) continue;
    for (const [cx, cy] of cells) grid[cy][cx] = String.fromCharCode(65 + count);
    count++;
  }
  return grid.map((row) => row.join(""));
}

function draw(puzzle, places) {
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill("."));
  for (const w of puzzle.walls) grid[Math.floor(w / SIZE)][w % SIZE] = "#";
  puzzle.blocks.forEach((b, i) => {
    for (let k = 0; k < b.length; k++) {
      if (b.across) grid[b.line][places[i] + k] = b.name;
      else grid[places[i] + k][b.line] = b.name;
    }
  });
  return grid.map((row) => row.join(""));
}

// Every position reachable from this layout, with its distance from the nearest solved one.
function distances(puzzle, start, most) {
  const all = new Map([[keyOf(start), start]]);
  for (const places of all.values()) {
    for (const move of slides(puzzle, places)) {
      const next = after(places, move), k = keyOf(next);
      if (!all.has(k)) all.set(k, next);
    }
    if (all.size > most) return null;
  }
  const far = new Map();
  let edge = [...all.values()].filter((p) => isSolved(puzzle, p));
  for (const p of edge) far.set(keyOf(p), 0);
  for (let d = 1; edge.length; d++) {
    const next = [];
    for (const places of edge) {
      for (const move of slides(puzzle, places)) {
        const to = after(places, move), k = keyOf(to);
        if (!far.has(k)) { far.set(k, d); next.push(to); }
      }
    }
    edge = next;
  }
  return { all, far };
}

function inTheWay(puzzle, places) {
  const from = places[0] + puzzle.blocks[0].length;
  return puzzle.blocks.filter((b, i) =>
    i && !b.across && b.line >= from && places[i] <= ROW && places[i] + b.length > ROW).length;
}

function directWinRate(puzzle, start, limit, games = 150) {
  let wins = 0;
  for (let g = 0; g < games; g++) {
    let places = start, last = -1;
    for (let m = 0; m < limit; m++) {
      if (isSolved(puzzle, places)) { wins++; break; }
      const moves = slides(puzzle, places).filter((s) => s.block !== last);
      if (!moves.length) break;
      const rated = moves.map((s) => {
        const next = after(places, s);
        return [isSolved(puzzle, next) ? 99 : -inTheWay(puzzle, next) + (s.block === 0 && s.to > places[0] ? 0.5 : 0), s];
      });
      const best = Math.max(...rated.map(([r]) => r));
      const good = rated.filter(([r]) => r === best);
      const move = good[below(good.length)][1];
      places = after(places, move);
      last = move.block;
    }
  }
  return (100 * wins) / games;
}

function attempt([tier, walls, low, high, minDetours, maxWin]) {
  const puzzle = load(randomRows(walls));
  if (puzzle.blocks.length < 4) return null;
  const map = distances(puzzle, puzzle.start, 20000);
  if (!map) return null;
  const fits = [...map.far].filter(([, d]) => d >= low && d <= high);
  if (!fits.length) return null;
  const [k, d] = fits[below(fits.length)];
  const start = map.all.get(k);
  const moves = solve(puzzle, start);
  const detours = moves.length - new Set(moves.map((m) => m.block)).size;
  if (detours < minDetours) return null;
  const win = directWinRate(puzzle, start, d * 2 + 4);
  if (win > maxWin) return null;
  const facts = `shortest ${d}, detours ${detours}, direct play wins ${win.toFixed(0)}%`;
  return { score: detours - win / 10, line: `  { tier: "${tier}", rows: [${draw(puzzle, start).map((r) => `"${r}"`).join(", ")}] }, // ${facts}`,
    note: `${tier} walls ${walls} blocks ${puzzle.blocks.length}: ${facts}` };
}

const [number, mode, seconds = 14] = globalThis.arguments ?? [];
const index = Number(number) - 1;
seed = 4001 * (index + 1);
const endAt = Date.now() + seconds * 1000;
let made = null, found = 0;
// The first few levels take any fit. Later ones use all their time to find the best detours.
while (Date.now() < endAt && !(made && index < 4)) {
  const next = attempt(PLAN[index]);
  if (!next) continue;
  found++;
  if (!made || next.score > made.score) made = next;
}
if (mode === "report") print(`${number}: ${made ? made.note : "NONE FOUND " + PLAN[index].join(" ")} (${found} fit)`);
else if (made) print(made.line);
else throw new Error(`No level found for ${number}`);
