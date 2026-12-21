// Works out Logic Grid puzzles the way a person does, one deduction at a time.
// Used to make levels, to check answers, and to choose hints.
import { CATEGORIES, sentence } from "./logic-grid-words.js";

export const YES = 1, NO = -1, BLANK = 0;

// Items are numbered across all categories: item i of category c is c * size + i.
export function load(level) {
  const { size, cats } = level;
  const labels = cats.flatMap((c) => CATEGORIES[c].items.slice(0, size));
  const id = (label) => labels.indexOf(label);
  const catOf = (item) => Math.floor(item / size);
  const categoryOf = (label) => CATEGORIES[cats[catOf(id(label))]];
  const clues = level.clues.map(([kind, ...rest]) =>
    kind === "before" || kind === "next"
      ? { kind, order: cats.indexOf(rest[0]) * size, items: rest.slice(1).map(id) }
      : { kind, items: rest.map(id) });
  return {
    size, labels, catOf, clues, total: labels.length,
    titles: cats.map((c) => CATEGORIES[c].label),
    texts: level.clues.map((clue) => sentence(clue, categoryOf)),
  };
}

// What we know about every pair of items.
export function blankBoard(p) {
  return Array.from({ length: p.total }, (_, a) =>
    Array.from({ length: p.total }, (_, b) => (a === b ? YES : p.catOf(a) === p.catOf(b) ? NO : BLANK)));
}

const members = (p, cat) => Array.from({ length: p.size }, (_, i) => cat * p.size + i);

export function mark(p, board, a, b, value) {
  board[a][b] = board[b][a] = value;
  if (value !== YES) return;
  for (const x of members(p, p.catOf(b))) if (x !== b) board[a][x] = board[x][a] = NO;
  for (const x of members(p, p.catOf(a))) if (x !== a) board[b][x] = board[x][b] = NO;
}

// Everything one clue says directly, given what is already known.
function* fromClue(p, board, clue) {
  const [a, b, x, y] = clue.items;
  const only = function* (item, m, n) {
    for (const z of members(p, p.catOf(m))) if (z !== m && z !== n) yield [item, z, NO];
  };
  switch (clue.kind) {
    case "is": yield [a, b, YES]; break;
    case "not": yield [a, b, NO]; break;
    case "neither": yield [a, b, NO]; yield [a, x, NO]; break;
    case "either": yield* only(a, b, x); break;
    case "pair": yield [a, b, NO]; yield* only(a, x, y); yield* only(b, x, y); break;
    default: {
      yield [a, b, NO];
      const can = (item, k) => k >= 0 && k < p.size && board[item][clue.order + k] !== NO;
      const spots = [...Array(p.size).keys()];
      for (const k of spots) {
        const later = clue.kind === "next" ? can(b, k + 1) : spots.some((j) => j > k && can(b, j));
        const earlier = clue.kind === "next" ? can(a, k - 1) : spots.some((j) => j < k && can(a, j));
        if (!later) yield [a, clue.order + k, NO];
        if (!earlier) yield [b, clue.order + k, NO];
      }
    }
  }
}

// The next thing that can be worked out, easiest reasoning first, or null.
export function nextStep(p, board) {
  const cats = p.total / p.size;
  for (let a = 0; a < p.total; a++) {
    for (let c = 0; c < cats; c++) {
      if (c === p.catOf(a)) continue;
      const open = members(p, c).filter((b) => board[a][b] !== NO);
      if (open.length === 1 && board[a][open[0]] === BLANK) {
        return { a, b: open[0], value: YES, why: "last" };
      }
    }
  }
  for (let i = 0; i < p.clues.length; i++) {
    for (const [a, b, value] of fromClue(p, board, p.clues[i])) {
      if (board[a][b] === BLANK) return { a, b, value, why: "clue", clue: i };
    }
  }
  for (let a = 0; a < p.total; a++) {
    for (let via = 0; via < p.total; via++) {
      if (via === a || board[a][via] !== YES) continue;
      for (let b = 0; b < p.total; b++) {
        if (board[a][b] === BLANK && board[via][b] !== BLANK) {
          return { a, b, value: board[via][b], why: "match", via };
        }
      }
    }
  }
  for (let a = 0; a < p.total; a++) {
    for (let b = a + 1; b < p.total; b++) {
      if (board[a][b] !== BLANK) continue;
      for (let c = 0; c < cats; c++) {
        if (c === p.catOf(a) || c === p.catOf(b)) continue;
        if (members(p, c).every((x) => board[a][x] === NO || board[b][x] === NO)) {
          return { a, b, value: NO, why: "clash", cat: c };
        }
      }
    }
  }
  return null;
}

// Solves by deduction alone. solved is false if guessing would be needed.
export function deduce(p) {
  const board = blankBoard(p);
  const used = { last: 0, clue: 0, match: 0, clash: 0 };
  for (let step; (step = nextStep(p, board)); ) {
    used[step.why]++;
    mark(p, board, step.a, step.b, step.value);
  }
  return { board, used, solved: board.every((row) => !row.includes(BLANK)) };
}
