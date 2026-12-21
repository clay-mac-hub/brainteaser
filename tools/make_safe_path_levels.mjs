// Makes one Safe Path board, chosen by number. Run them all with: sh tools/make_safe_path_levels.sh
// Every board can be cleared without guessing. Difficulty is how many clues have to be combined
// at once, and how often, not how big the board is.
import { load, clear } from "../js/games/safe-path-rules.js";

// tier, size, mines, most clues combined at once, hidden numbers, together/split clues, least and most work
const PLAN = [
  ["Easy", 4, 3, 1, 0, 0, 0, 0], ["Easy", 5, 4, 1, 0, 0, 0, 0], ["Easy", 5, 6, 1, 0, 0, 0, 0],
  ["Easy", 5, 6, 2, 0, 0, 1, 1], ["Easy", 5, 7, 2, 0, 0, 1, 2], ["Easy", 5, 7, 2, 0, 0, 2, 3],
  ["Easy", 6, 9, 2, 0, 0, 2, 4], ["Easy", 6, 10, 2, 0, 0, 3, 5], ["Easy", 6, 11, 2, 0, 0, 4, 6], ["Easy", 6, 11, 3, 0, 0, 5, 8],
  ["Medium", 5, 7, 2, 4, 0, 3, 6], ["Medium", 5, 7, 3, 5, 0, 5, 9], ["Medium", 6, 9, 3, 6, 0, 7, 11],
  ["Medium", 6, 10, 3, 7, 0, 9, 13], ["Medium", 6, 10, 3, 8, 0, 11, 16], ["Medium", 6, 11, 3, 9, 0, 13, 18],
  ["Medium", 7, 14, 3, 11, 0, 15, 21], ["Medium", 6, 11, 4, 9, 0, 18, 25], ["Medium", 7, 14, 4, 12, 0, 21, 29], ["Medium", 7, 15, 4, 13, 0, 24, 34],
  ["Hard", 5, 7, 2, 3, 3, 3, 7], ["Hard", 5, 8, 3, 5, 3, 7, 13], ["Hard", 6, 10, 3, 6, 4, 11, 17],
  ["Hard", 6, 11, 3, 8, 4, 14, 20], ["Hard", 6, 11, 4, 9, 4, 18, 24], ["Hard", 6, 12, 4, 10, 5, 22, 28],
  ["Hard", 7, 15, 4, 13, 5, 23, 32], ["Hard", 6, 12, 4, 10, 5, 25, 36], ["Hard", 7, 15, 4, 14, 6, 27, 40], ["Hard", 7, 16, 4, 15, 6, 30, 60],
];

let seed = 1;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n) => Math.floor(random() * n);
const pick = (list) => list[below(list.length)];

function attempt([, size, mines, most, hide, linked, low, high]) {
  const n = size * size;
  const board = Array(n).fill(".");
  for (let left = mines; left > 0;) { const i = below(n); if (board[i] === ".") { board[i] = "*"; left--; } }
  const rows = (b) => Array.from({ length: size }, (_, y) => b.slice(y * size, y * size + size).join(""));
  const rate = (b) => clear(load(rows(b)), most);
  const p = load(rows(board));
  // Open one good starting square, then another wherever the reasoning gets stuck.
  const free = board.flatMap((m, i) => (m === "." ? [i] : []));
  const zeros = free.filter((i) => p.count[i] === 0);
  board[pick(zeros.length ? zeros : free)] = "o";
  const shaped = free.filter((i) => p.count[i] > 1 && board[i] === ".").sort(() => random() - 0.5).slice(0, linked);
  shaped.forEach((i) => { board[i] = "+"; });
  let now = rate(board);
  for (let extra = 0; now.stuck; extra++) {
    if (extra > 2) return null;
    const i = pick(free.filter((c) => !now.seen[c]));
    board[i] = board[i] === "+" ? "O" : "o";
    now = rate(board);
  }
  // Hide numbers one at a time, as long as the board can still be cleared and gets no easier.
  let hidden = 0;
  for (const i of [...free].sort(() => random() - 0.5)) {
    if (hidden >= hide || now.work >= high) break;
    if (board[i] !== ".") continue;
    board[i] = "?";
    const next = rate(board);
    if (next.stuck || next.work < now.work || next.work > high) board[i] = ".";
    else { now = next; hidden++; }
  }
  // Drop any side-by-side or split clue that isn't needed.
  let needed = 0;
  for (const i of shaped) {
    const was = board[i];
    board[i] = was === "O" ? "o" : ".";
    const next = rate(board);
    if (!next.stuck && next.work >= now.work && next.work <= high) now = next;
    else { board[i] = was; needed++; }
  }
  if (hide && hidden < Math.min(3, hide)) return null;
  if (linked && needed < Math.min(2, linked)) return null;
  return { work: now.work, fits: now.work >= low && now.work <= high, rows: rows(board), now, hidden, needed };
}

const [number, mode, seconds = 40, extra = 0] = globalThis.arguments ?? [];
const index = Number(number) - 1, plan = PLAN[index];
seed = 5003 * (index + 1) + 7717 * Number(extra); // extra tries a different set of boards
const endAt = Date.now() + seconds * 1000;
let made = null, tries = 0;
while (!made?.fits && Date.now() < endAt) {
  tries++;
  const next = attempt(plan);
  if (next && (!made || next.fits || next.work > made.work)) made = next;
}
if (mode === "report") {
  print(`${number}: ${made?.fits ? "" : "MISSED "}${plan[0]} ${plan[1]}x${plan[1]} work ${made?.work} (wanted ${plan.slice(6)}) steps ${made?.now.steps.slice(1)} totals ${made?.now.totals} hidden ${made?.hidden} linked ${made?.needed} ${made?.rows.join("/")} (${tries} tries)`);
} else if (made?.fits) print(`  { tier: "${plan[0]}", board: ${JSON.stringify(made.rows)} }, // work ${made.work}`);
else throw new Error(`No level found for ${number}`);
