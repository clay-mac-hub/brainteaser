// Checks that every Rule Machine rule can be worked out by testing, and how many tests that takes.
// A careful solver starts with every rule in the game that takes the same kind of input, and tests
// whatever narrows them down most, until all that are left predict the same things.
import { RULES, choices } from "../js/games/rule-machine-rules.js";
import levels from "../js/games/rule-machine-levels.js";

const everything = {};
for (const [name, rule] of Object.entries(RULES)) {
  for (const p of rule.params) (everything[rule.takes] ??= []).push({ name, rule, p });
}
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const inputs = {
  one: span(0, 60), memory: span(0, 12),
  two: span(0, 10).flatMap((a) => span(0, 10).map((b) => [a, b])),
};

function testsNeeded(target) {
  const { takes } = target.rule;
  let left = everything[takes], last = 0, turn = 1, used = 0;
  const probes = choices(target.rule);
  const same = () => {
    const lasts = takes === "memory" ? span(0, 12) : [0], turns = takes === "memory" ? [1, 2] : [1];
    return left.every((h) => probes.every((x) => lasts.every((l) => turns.every((t) =>
      h.rule.run(x, h.p, l, t) === target.rule.run(x, target.p, l, t)))));
  };
  while (!same()) {
    if (used > 25) return Infinity;
    let best = null, fewest = Infinity;
    for (const x of inputs[takes]) {
      const groups = new Map();
      for (const h of left) { const y = h.rule.run(x, h.p, last, turn); groups.set(y, (groups.get(y) ?? 0) + 1); }
      const cost = [...groups.values()].reduce((n, c) => n + c * c, 0);
      if (cost < fewest) { fewest = cost; best = x; }
    }
    if (fewest === left.length ** 2 && takes !== "memory") return Infinity; // nothing tells them apart
    if (fewest === left.length ** 2) best = inputs.memory[(used * 5 + 3) % 13];
    const y = target.rule.run(best, target.p, last, turn);
    left = left.filter((h) => h.rule.run(best, h.p, last, turn) === y);
    last = best;
    turn++;
    used++;
  }
  return used;
}

const [part = 0, parts = 1] = (globalThis.arguments ?? []).map(Number);
levels.forEach((level, i) => {
  if (i % parts !== part) return;
  const rule = RULES[level.rule];
  const needs = rule.params.map((p) => testsNeeded({ name: level.rule, rule, p }));
  const outs = rule.params.flatMap((p) => choices(rule).map((x) => rule.run(x, p, 7, 1)));
  const most = Math.max(...needs);
  const bad = outs.some((y) => !Number.isInteger(y) || y < 0 || y > 999);
  print(`${String(i + 1).padStart(2, "0")} ${level.rule}: ${rule.params.length} versions, needs up to ${most} tests, 3 stars in ${level.three}, answers ${Math.min(...outs)} to ${Math.max(...outs)}${
    most + 1 > level.three ? "  <<< TOO TIGHT" : ""}${bad ? "  <<< BAD ANSWER" : ""}`);
});
