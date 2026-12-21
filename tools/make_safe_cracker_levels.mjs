// Makes the safes for one Safe Cracker level. Use make_safe_cracker_levels.sh to make them all.
//   jsc -m tools/make_safe_cracker_levels.mjs -- <level number> <seconds> [report]
import { holds, solve, combinations, study, effort } from "../js/games/safe-cracker-rules.js";

const any = (list) => list[Math.floor(Math.random() * list.length)];
const upTo = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// What each level is made of. clues: a type for each clue ("x|y" picks one). clash: how many clues contradict each other.
const PLANS = [
  { size: 3, clues: ["none", "placed", "placed", "moved"] },
  { size: 3, clues: ["none", "placed", "moved", "moved"] },
  { size: 3, clues: ["two", "moved", "moved", "moved"] },
  { size: 3, clues: ["none", "two", "moved", "placed|moved"] },
  { size: 3, clues: ["total", "none", "moved", "placed"] },
  { size: 3, clues: ["bigger", "none", "two", "moved"] },
  { size: 3, clues: ["odds", "none", "two", "moved"] },
  { size: 3, clues: ["total", "sum", "bigger", "moved"] },
  { size: 3, clues: ["times", "total", "moved", "odds|top"] },
  { size: 3, clues: ["total", "two", "moved", "top|gap"] },
  { size: 4, clues: ["sum", "more", "bigger", "none", "placed"] },
  { size: 4, clues: ["product", "total", "more", "moved"] },
  { size: 4, clues: ["total", "gap", "product", "odds", "bigger"] },
  { size: 4, clues: ["none", "two", "two", "placed|moved", "bigger"] },
  { size: 4, clues: ["two", "two", "two", "odds", "sum"] },
  { size: 4, clues: ["three", "two", "two", "top"] },
  { size: 3, clues: ["below", "touch", "none", "moved"] },
  { size: 4, clues: ["below", "row", "touch", "none", "sum"] },
  { size: 4, clues: ["corners", "column", "touch", "total", "bigger"] },
  { size: 4, clues: ["touch", "touch", "column|row", "corners", "two"] },
  { size: 4, repeats: true, clues: ["same", "total", "times|more", "odds"] },
  { size: 4, repeats: true, clues: ["kinds", "total", "product", "top"] },
  { size: 4, repeats: true, clues: ["kinds", "total", "gap", "corners", "bigger"] },
  { size: 3, clues: ["either", "either", "none", "two"] },
  { size: 3, clues: ["if", "either", "total", "two"] },
  { size: 4, clues: ["if", "either", "total", "sum", "two"] },
  { size: 3, lie: true, clash: [2, 2], clues: ["placed", "moved", "none", "two", "odds"] },
  { size: 3, lie: true, clash: [2, 3], clues: ["total", "two", "bigger", "moved", "sum"] },
  { size: 3, lie: true, clash: [3, 4], clues: ["total", "two", "moved", "touch|column", "odds"] },
  { size: 4, lie: true, clash: [2, 4], clues: ["total", "two", "two", "product|times", "more", "corners|odds"] },
];

const [n, seconds, mode] = arguments.map((a) => (isNaN(a) ? a : Number(a)));
const plan = PLANS[n - 1];
const pos = (k) => { const a = Array.from({ length: plan.size }, (_, i) => i), out = []; while (out.length < k) out.push(a.splice(upTo(0, a.length - 1), 1)[0]); return out; };
const ordered = () => pos(2).sort();
const digits = () => any(combinations(plan.size, false)).join("");
const simple = () => any([() => ["is", pos(1)[0], upTo(0, 9)], () => ["odd", pos(1)[0]], () => ["even", pos(1)[0]], () => ["over", pos(1)[0], upTo(3, 6)], () => ["bigger", ...pos(2)]])();
const twoSimple = () => { for (;;) { const a = simple(), b = simple(); if (a[1] !== b[1] && !(a[0] === "bigger" && b[0] === "bigger")) return [a, b]; } };
const DRAW = {
  none: () => ["guess", digits(), 0, 0],
  placed: () => ["guess", digits(), 1, 0],
  moved: () => ["guess", digits(), 0, 1],
  two: () => ["guess", digits(), ...any([[1, 1], [0, 2], [2, 0]])],
  three: () => ["guess", digits(), ...any([[1, 2], [0, 3]])],
  total: () => ["total", upTo(6, plan.size * 7)],
  sum: () => ["sum", ...ordered(), upTo(3, 16)],
  product: () => ["product", ...ordered(), any([6, 8, 12, 14, 15, 16, 18, 20, 21, 24, 28, 30, 32, 35, 36, 40, 42])],
  gap: () => ["gap", ...ordered(), upTo(2, 7)],
  more: () => ["more", ...pos(2), upTo(2, 6)],
  times: () => ["times", ...pos(2), any([2, 3])],
  bigger: () => ["bigger", ...pos(2)],
  top: () => ["top", pos(1)[0]],
  odds: () => ["odds", upTo(0, plan.size - 1)],
  touch: () => ["touch", ...ordered()],
  column: () => ["column", ...ordered()],
  row: () => ["row", ...ordered()],
  below: () => ["below", ...pos(2)],
  corners: () => ["corners", upTo(1, plan.size - 1)],
  same: () => ["same", ...ordered()],
  kinds: () => ["kinds", upTo(2, 3)],
  either: () => ["either", ...twoSimple()],
  if: () => ["if", ...twoSimple()],
};

function attempt() {
  const code = any(combinations(plan.size, plan.repeats));
  if (plan.repeats && new Set(code).size === plan.size) return null;
  const falseAt = plan.lie ? upTo(0, plan.clues.length - 1) : -1;
  let left = combinations(plan.size, plan.repeats);
  const clues = [];
  for (let i = 0; i < plan.clues.length; i++) {
    let clue, tries = 0;
    do { if (++tries > 3000) return null; clue = DRAW[any(plan.clues[i].split("|"))](); }
    while (holds(clue, code) === (i === falseAt) || clues.some((c) => String(c) === String(clue)));
    clues.push(clue);
    if (plan.lie) continue;
    const next = left.filter((c) => holds(clue, c));
    if (next.length === left.length) return null; // it tells you nothing new
    left = next;
  }
  if (!plan.lie && left.length !== 1) return null;
  if (solve(plan, clues).length !== 1) return null;
  // Every clue has to matter.
  if (!plan.lie && clues.some((_, i) => solve(plan, clues.filter((__, k) => k !== i)).length === 1)) return null;
  clues.sort(() => Math.random() - 0.5);
  const e = effort(study(plan, clues));
  if (!e || (plan.clash && (e.clash < plan.clash[0] || e.clash > plan.clash[1]))) return null;
  return { clues, code: code.join(""), ...e };
}

const end = Date.now() + seconds * 1000, found = [];
let tried = 0;
while (Date.now() < end && found.length < 400) { tried++; const f = attempt(); if (f) found.push(f); }
found.sort((a, b) => a.total - b.total);
const at = (q) => found[Math.floor((found.length - 1) * q)]?.total;
if (mode === "report") {
  print(`${String(n).padStart(2, "0")} found ${found.length} of ${tried}, effort ${[0, 0.25, 0.5, 0.75, 1].map(at).join(" ")}, most clues at once ${any(found)?.most}`);
} else {
  // Ten safes from one part of the range, so every version of a level is about as hard.
  const [low, high] = n <= 10 ? [0.2, 0.6] : n <= 20 ? [0.35, 0.75] : [0.5, 0.9];
  const middle = found.slice(Math.floor(found.length * low), Math.ceil(found.length * high));
  const chosen = [], codes = new Set();
  for (const f of middle.sort(() => Math.random() - 0.5)) if (chosen.length < 10 && !codes.has(f.code)) { codes.add(f.code); chosen.push(f); }
  const tier = n <= 10 ? "Easy" : n <= 20 ? "Medium" : "Hard";
  if (chosen.length < 10) throw Error(`only ${chosen.length} safes`);
  print(`  { tier: "${tier}", size: ${plan.size}${plan.repeats ? ", repeats: true" : ""}${plan.lie ? ", lie: true" : ""}, safes: [\n${chosen.map((f) => `    ${JSON.stringify(f.clues)},`).join("\n")}\n  ] },`);
}
