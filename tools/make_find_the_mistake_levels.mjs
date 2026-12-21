// Makes the Find the Mistake levels. Every sequence comes from a family of patterns below.
// A level is fair when changing its wrong number is the only way to make it fit any pattern
// from any family, and there's only one value that fixes it.
//   jsc -m tools/make_find_the_mistake_levels.mjs
const L = 7;
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const seq = (f) => span(0, L - 1).map(f);
const grow = (start, step) => { const s = [start]; while (s.length < L) s.push(step(s.at(-1), s.length)); return s; };
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

// Each family: every version as { s, rule, hint }.
const FAMILIES = {
  add: () => span(0, 60).flatMap((a) => span(-15, 15).filter((d) => d).map((d) => ({
    s: seq((n) => a + d * n), rule: d > 0 ? `Add ${d} each time.` : `Subtract ${-d} each time.`, hint: "Check the gap between each pair of numbers." }))),
  times: () => [2, 3, 4].flatMap((r) => span(1, 12).map((a) => ({ s: seq((n) => a * r ** n), rule: `Multiply by ${r} each time.`, hint: "Adding won't explain it. Try multiplying." }))),
  halve: () => span(1, 6).map((m) => ({ s: seq((n) => m * 2 ** (L - 1 - n)), rule: "Halve each time.", hint: "Each number is part of the one before." })),
  squares: () => span(0, 5).flatMap((o) => span(-5, 20).map((c) => ({
    s: seq((n) => (n + o) ** 2 + c), rule: `Square numbers${c ? (c > 0 ? ` plus ${c}` : ` minus ${-c}`) : ""}: ${o + 1}×${o + 1}${c ? (c > 0 ? `+${c}` : `−${-c}`) : ""}, then ${o + 2}×${o + 2}${c ? (c > 0 ? `+${c}` : `−${-c}`) : ""}, and so on.`,
    hint: "Try multiplying numbers by themselves." }))),
  cubes: () => span(0, 3).map((o) => ({ s: seq((n) => (n + o) ** 3), rule: "Cube numbers: a number times itself, times itself again.", hint: "The numbers grow fast. Try multiplying a number by itself twice." })),
  gaps: () => span(0, 20).flatMap((a) => span(1, 8).flatMap((d) => span(1, 4).map((e) => ({
    s: seq((n) => a + d * n + (e * n * (n - 1)) / 2), rule: `The gaps grow by ${e} each time: ${d}, ${d + e}, ${d + 2 * e}, and so on.`, hint: "Write down the gaps. Do they follow a pattern of their own?" })))),
  timesPlus: () => [2, 3].flatMap((m) => span(-3, 5).filter((c) => c).flatMap((c) => span(1, 6).map((a) => ({
    s: grow(a, (x) => x * m + c), rule: `Multiply by ${m}, then ${c >= 0 ? `add ${c}` : `subtract ${-c}`}.`, hint: "Each number comes from the one before, in two steps." })))),
  fib: () => span(1, 9).flatMap((a) => span(1, 9).map((b) => ({ s: grow(a, (x, i) => (i === 1 ? b : null)), a, b })))
    .map(({ a, b }) => { const s = [a, b]; while (s.length < L) s.push(s.at(-1) + s.at(-2)); return { s, rule: "Each number is the two before it added together.", hint: "Try combining two numbers to make the next." }; }),
  zigzag: () => span(1, 30).flatMap((a) => span(2, 9).flatMap((p) => span(1, 9).filter((q) => q !== p).map((q) => ({
    s: seq((n) => a + Math.ceil(n / 2) * p - Math.floor(n / 2) * q), rule: `Add ${p}, then subtract ${q}, and repeat.`, hint: "The numbers go up and down. Look at every step." })))),
  weave: () => span(0, 20).flatMap((a) => span(-4, 9).flatMap((d) => span(0, 20).flatMap((b) => span(-4, 9).filter((e) => e !== d || b !== a + d / 2).map((e) => ({
    s: seq((n) => (n % 2 ? b + e * ((n - 1) / 2) : a + d * (n / 2))), rule: d === e
      ? `Two patterns take turns, and both ${d >= 0 ? `add ${d}` : `subtract ${-d}`} each time: look at the 1st, 3rd, 5th... and then the 2nd, 4th, 6th...`
      : `Two patterns take turns: the 1st, 3rd, 5th... ${d >= 0 ? `add ${d}` : `subtract ${-d}`}, and the 2nd, 4th, 6th... ${e >= 0 ? `add ${e}` : `subtract ${-e}`}.`,
    hint: "Look at every other number." }))))),
  timesAdd: () => [2, 3].flatMap((m) => span(1, 6).flatMap((k) => span(1, 6).map((a) => ({
    s: grow(a, (x, i) => (i % 2 ? x * m : x + k)), rule: `Multiply by ${m}, then add ${k}, and repeat.`, hint: "Two different steps take turns." })))),
  doubling: () => span(0, 10).flatMap((a) => span(1, 4).map((d) => ({ s: seq((n) => a + d * (2 ** n - 1)), rule: `The gaps double each time: ${d}, ${2 * d}, ${4 * d}, and so on.`, hint: "Write down the gaps between the numbers." }))),
  primes: () => span(0, 8).map((o) => ({ s: PRIMES.slice(o, o + L), rule: "Prime numbers: numbers that only divide by 1 and themselves.", hint: "These numbers have no pattern of gaps. What else do they have in common?" })),
  triangle: () => span(0, 4).flatMap((o) => span(0, 10).map((c) => ({ s: seq((n) => ((n + o + 1) * (n + o + 2)) / 2 + c), rule: "Add 1 more each time: the gaps go up by 1.", hint: "Write down the gaps between the numbers." }))),
};

const all = Object.fromEntries(Object.entries(FAMILIES).map(([k, f]) => [k, f()]));
const masked = new Map(); // a sequence with one number hidden -> the different sequences that fit
const exact = new Set();
for (const list of Object.values(all)) for (const { s } of list) {
  exact.add(s.join());
  for (let i = 0; i < L; i++) { const k = s.map((x, j) => (j === i ? "*" : x)).join(); if (!masked.has(k)) masked.set(k, new Set()); masked.get(k).add(s.join()); }
}

// Which family each level uses, and how big its numbers may get.
const PLANS = [
  ["Easy", "add", 60], ["Easy", "add", 99], ["Easy", "times", 200], ["Easy", "add", 99], ["Easy", "squares", 99],
  ["Easy", "halve", 200], ["Easy", "add", 99], ["Easy", "times", 999], ["Easy", "triangle", 99], ["Easy", "squares", 150],
  ["Medium", "gaps", 150], ["Medium", "zigzag", 99], ["Medium", "timesPlus", 400], ["Medium", "fib", 150], ["Medium", "cubes", 400],
  ["Medium", "gaps", 200], ["Medium", "zigzag", 99], ["Medium", "doubling", 300], ["Medium", "timesPlus", 999], ["Medium", "fib", 200],
  ["Hard", "weave", 99], ["Hard", "timesAdd", 400], ["Hard", "primes", 99], ["Hard", "weave", 99], ["Hard", "doubling", 400],
  ["Hard", "timesAdd", 600], ["Hard", "primes", 99], ["Hard", "weave", 99], ["Hard", "squares", 300], ["Hard", "timesPlus", 999],
];
const any = (list) => list[Math.floor(Math.random() * list.length)];
const used = new Set();
print("// show: the numbers the player sees, with one mistake. wrong: which one (from 0). answer: the right number.");
print("// Made by tools/make_find_the_mistake_levels.mjs, which checks that only one number can be fixed,");
print("// in only one way, to fit any pattern it knows. Add new levels at the end.");
print("export default [");
PLANS.forEach(([tier, family, top], n) => {
  const ok = all[family].filter(({ s }) => s.every((x) => x >= 0 && x <= top) && new Set(s).size === L && !used.has(s.join()));
  for (let t = 0; t < 20000; t++) {
    const v = any(ok);
    const i = 1 + Math.floor(Math.random() * (L - 1)); // never the very first number
    const right = v.s[i];
    const delta = any([-3, -2, -1, 1, 2, 3, 4, 5, -5, 10, -10]);
    const wrong = right + delta;
    if (wrong < 0 || v.s.includes(wrong)) continue;
    const show = v.s.map((x, j) => (j === i ? wrong : x));
    if (exact.has(show.join())) continue;
    if (masked.get(v.s.map((x, j) => (j === i ? "*" : x)).join()).size !== 1) continue; // only one fix
    if (show.some((_, j) => j !== i && masked.has(show.map((x, k) => (k === j ? "*" : x)).join()))) continue; // only one mistake
    used.add(v.s.join());
    print(`  { tier: "${tier}", show: ${JSON.stringify(show)}, wrong: ${i}, answer: ${right}, rule: ${JSON.stringify(v.rule)}, hint: ${JSON.stringify(v.hint)} },`);
    return;
  }
  throw Error(`level ${n + 1} could not be made`);
});
print("];");
