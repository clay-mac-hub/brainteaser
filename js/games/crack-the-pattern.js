// One game made of four kinds of number puzzle. The player picks Easy, Medium or Hard,
// and gets a random puzzle of either kind at that difficulty.
// To add a kind: import it, add it to KINDS, and its levels join the list.
import sequences from "./number-sequences.js";
import machine from "./rule-machine.js";
import keypad from "./scrambled-keypad.js";
import mistake from "./find-the-mistake.js";

const KINDS = [
  { ...sequences, label: "Sequence" },
  { ...machine, label: "Rule machine" },
  { ...keypad, label: "Scrambled keypad" },
  { ...mistake, label: "Find the mistake" },
];

const levels = KINDS.flatMap((kind, k) => kind.levels.map((level) => ({ ...level, kind: k })));

export default {
  id: "crack-the-pattern",
  name: "Crack the Pattern",
  tagline: "Find the hidden rule behind the numbers",
  howTo: "Pick a difficulty and you'll get a random puzzle: find what comes next, crack a rule machine, unscramble a keypad, or find the mistake in a pattern.",
  color: "#8fd0ff",
  choose: true, // pick a difficulty instead of unlocking levels
  kindOf: (level) => ({ name: KINDS[level.kind].label, howTo: KINDS[level.kind].howTo }),
  // Stars earned in the two games this replaced: [old game, where its levels start here]
  // New kinds go at the end of KINDS, so stars already earned keep their places.
  adopt: [["number-sequences", 0], ["rule-machine", sequences.levels.length]],
  levels,
  start: (el, level, api) => KINDS[level.kind].start(el, level, api),
};
