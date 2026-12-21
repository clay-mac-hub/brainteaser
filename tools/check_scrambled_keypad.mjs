// Checks every Scrambled Keypad pattern: how many extra presses a careful player needs.
// The player knows every pattern at the same difficulty, presses whatever narrows them down most,
// and types the code as soon as every pattern still possible agrees on the next key.
//   jsc -m tools/check_scrambled_keypad.mjs -- <part> <parts>
import { PATTERNS } from "../js/games/scrambled-keypad-rules.js";
import levels from "../js/games/scrambled-keypad-levels.js";

const KEYS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const byTier = {};
for (const level of levels) for (const p of PATTERNS[level.pattern].params) (byTier[level.tier] ??= []).push({ name: level.pattern, pat: PATTERNS[level.pattern], p });

// Plays one code. Returns the number of presses that didn't end up in the code.
function play(level, target, code) {
  let left = byTier[level.tier], display = [], press = 1, extra = 0;
  const state = () => ({ press, last: display.at(-1) ?? 0, place: display.length + 1 });
  for (let guard = 0; display.length < code.length && guard < 60; guard++) {
    const s = state(), want = code[display.length];
    const keysFor = left.map((h) => KEYS.find((k) => h.pat.type(k, h.p, s) === want));
    let key;
    if (keysFor.every((k) => k === keysFor[0]) && keysFor[0] !== undefined) key = keysFor[0];
    else {
      let fewest = Infinity;
      for (const k of KEYS) {
        const g = {};
        for (const h of left) { const y = h.pat.type(k, h.p, s); g[y] = (g[y] || 0) + 1; }
        // Prefer a press that might type the digit wanted anyway.
        const cost = Object.values(g).reduce((a, b) => a + b * b, 0) - (g[want] ? 0.5 : 0);
        if (cost < fewest) { fewest = cost; key = k; }
      }
    }
    const y = target.pat.type(key, target.p, s);
    left = left.filter((h) => h.pat.type(key, h.p, s) === y);
    press++;
    if (y === want) display.push(y);
    else extra++; // typed something else: delete it
  }
  return display.length === code.length ? extra : Infinity;
}

const [part = 0, parts = 1] = (globalThis.arguments ?? []).map(Number);
levels.forEach((level, i) => {
  if (i % parts !== part) return;
  const pat = PATTERNS[level.pattern];
  let worst = 0, total = 0, runs = 0;
  for (const p of pat.params) {
    for (let t = 0; t < 40; t++) {
      const code = Array.from({ length: level.digits }, () => Math.floor(Math.random() * 10));
      const e = play(level, { pat, p }, code);
      worst = Math.max(worst, e); total += e; runs++;
    }
  }
  print(`${String(i + 1).padStart(2, "0")} ${level.pattern}: ${pat.params.length} versions, extra presses average ${(total / runs).toFixed(1)}, worst ${worst}, 3 stars in ${level.three}${worst > level.three ? "  <<< TOO TIGHT" : ""}`);
});
