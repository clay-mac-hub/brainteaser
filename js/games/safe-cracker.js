import levels from "./safe-cracker-levels.js";
import { text, holds, solve, study, nextFact, clash } from "./safe-cracker-rules.js";

const NTH = ["1st", "2nd", "3rd", "4th"];
const LETTERS = "ABCDEF";
const lastSafe = {}; // so playing a level again gives a different safe

const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const clueNames = (uses) => `${uses.length === 1 ? "Clue" : "Clues"} ${list(uses.map((i) => LETTERS[i]))}`;

function make(tag, className, parent, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content != null) el.textContent = content;
  parent?.append(el);
  return el;
}

function start(el, level, { onStatus, onWin, onLose }) {
  const n = levels.indexOf(level);
  let pick;
  do pick = Math.floor(Math.random() * level.safes.length); while (level.safes.length > 1 && pick === lastSafe[n]);
  lastSafe[n] = pick;
  const clues = level.safes[pick];
  const [code] = solve(level, clues);
  const entry = Array(level.size).fill(null);
  let at = 0, crossing = false, done = false, hints = 0;
  let worked = null, known = [], trusted = 0; // what the hints have shown so far

  // The clues. Tap one to grey it out once you've used it.
  const note = make("p", "safe-note", el,
    `${level.size} numbers, ${level.repeats ? "and a number can be used more than once" : "all different"}.${
      clues.some((c) => /"(odd|odds|even)"/.test(JSON.stringify(c))) ? " 0 counts as even." : ""}`);
  if (level.lie) make("strong", "", note, " One clue is false.");
  const box = make("ol", "safe-clues", el);
  const rows = clues.map((clue, i) => {
    const li = make("li", "", box);
    const b = make("button", "", li);
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    make("span", "letter", b, LETTERS[i]);
    if (clue[0] === "guess") {
      const g = make("span", "tried", b);
      g.setAttribute("aria-label", `Tried ${[...clue[1]].join(" ")}:`);
      for (const d of clue[1]) make("span", "", g, d).setAttribute("aria-hidden", "true");
    }
    make("span", "says", b, text(clue));
    b.addEventListener("click", () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")));
    return li;
  });

  const dial = make("div", "safe-dial", el);
  const slots = entry.map((_, k) => {
    const s = make("button", "slot", dial);
    s.type = "button";
    s.addEventListener("click", () => { if (!done) { at = k; draw(); } });
    return s;
  });

  const pad = make("div", "keypad safe-pad", el);
  const keys = {};
  const addKey = (label, action, name) => {
    const key = make("button", "", pad, label);
    key.type = "button";
    if (name) key.setAttribute("aria-label", name);
    key.addEventListener("mousedown", (e) => e.preventDefault());
    key.addEventListener("click", action);
    return key;
  };
  for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 9]) keys[d] = addKey(String(d), () => press(d));
  addKey("⌫", erase, "Delete");
  keys[0] = addKey("0", () => press(0));
  const crossKey = addKey("Cross off", () => { crossing = !crossing; draw(); });
  crossKey.className = "cross";

  const open = make("button", "check-answer", el, "Open the safe");
  open.type = "button";
  open.addEventListener("click", check);
  const clue = make("p", "clue", el);
  clue.setAttribute("aria-live", "polite");

  function draw() {
    slots.forEach((s, k) => {
      s.textContent = entry[k] ?? "";
      s.classList.toggle("active", !done && k === at);
      s.setAttribute("aria-label", `${NTH[k]} number: ${entry[k] ?? "empty"}`);
    });
    crossKey.setAttribute("aria-pressed", String(crossing));
    crossKey.textContent = crossing ? "Done" : "Cross off";
    for (const d in keys) keys[d].setAttribute("aria-label", `${d}${keys[d].classList.contains("crossed") ? ", crossed off" : ""}`);
    open.disabled = done || entry.includes(null);
    if (!done) onStatus(crossing ? "Tap numbers you've ruled out" : "Work out the combination. You get one try.");
  }

  function press(d) {
    if (done) return;
    if (crossing) { keys[d].classList.toggle("crossed"); return draw(); }
    entry[at] = d;
    const empty = entry.findIndex((x, k) => x === null && k > at);
    at = empty >= 0 ? empty : Math.min(at + 1, level.size - 1);
    draw();
  }

  function erase() {
    if (done) return;
    if (entry[at] === null && at > 0) at--;
    entry[at] = null;
    draw();
  }

  function check() {
    if (done || entry.includes(null)) return;
    if (!level.repeats && new Set(entry).size < level.size) return onStatus("The numbers are all different. Change one first.");
    done = true;
    pad.hidden = open.hidden = true;
    rows.forEach((r) => r.classList.remove("hinted"));
    const right = entry.join("") === code.join("");
    slots.forEach((s, k) => { s.textContent = code[k]; s.classList.add(right ? "right" : entry[k] === code[k] ? "near" : "wrong"); });
    draw();
    if (right) {
      clue.textContent = "Click. The safe swings open.";
      onWin({ stars: hints === 0 ? 3 : hints === 1 ? 2 : 1, message: "Safe cracked", tip: "3 stars needs no hints." });
      return;
    }
    const broken = clues.map((c, i) => (holds(c, entry) ? -1 : i)).filter((i) => i >= 0);
    broken.forEach((i) => rows[i].classList.add("broken"));
    const yours = entry.join(" ");
    // With one false clue, a wrong answer breaks none of the clues or at least two.
    clue.textContent = `${broken.length
      ? `${yours} breaks ${broken.length === 1 ? "clue" : "clues"} ${list(broken.map((i) => LETTERS[i]))}.`
      : `${yours} fits every clue, but one of them has to be false.`} The combination was ${code.join(" ")}.`;
    onLose("The safe stays locked. Next time it's a new safe.");
  }

  function hint() {
    if (done) return false;
    worked ??= study(level, clues);
    rows.forEach((r) => r.classList.remove("hinted"));
    let say;
    if (level.lie && !trusted) {
      const c = clash(worked);
      trusted = c.trusted;
      say = `${clueNames(c.uses)} can't all be true, so the false clue is one of them. You can trust the ${c.uses.length === clues.length - 1 ? "other one" : "others"}.`;
      c.uses.forEach((i) => rows[i].classList.add("hinted"));
    } else {
      // Skip anything the player has already put in the right place.
      let f;
      for (;;) {
        f = nextFact(worked, known, trusted);
        if (!f) break;
        known.push(f);
        if (f.at === undefined ? !entry.includes(f.digit) : entry[f.at] !== f.digit) break;
      }
      if (!f) { clue.textContent = "Everything is in place. Open the safe!"; return true; }
      const doubt = level.lie && f.uses.some((i) => !(trusted & (1 << i)));
      say = `${doubt ? "Even with one clue false, c" : "C"}${clueNames(f.uses).slice(1)}${known.length > 1 ? ", with what you know already," : ""} ${f.uses.length === 1 ? "shows" : "show"} that ${
        f.at === undefined ? `${f.digit} is in the combination somewhere` : `the ${NTH[f.at]} number is ${f.digit}`}.`;
      f.uses.forEach((i) => rows[i].classList.add("hinted"));
    }
    clue.textContent = say;
    hints++;
    return true;
  }

  function onKey(e) {
    if (!el.isConnected || done) return document.removeEventListener("keydown", onKey);
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^\d$/.test(e.key)) press(Number(e.key));
    else if (e.key === "Backspace") erase();
    else if (e.key === "ArrowLeft") { at = Math.max(0, at - 1); draw(); }
    else if (e.key === "ArrowRight") { at = Math.min(level.size - 1, at + 1); draw(); }
    else if (e.key === "Enter" && e.target === document.body) check();
  }
  document.addEventListener("keydown", onKey);

  draw();
  return { hint };
}

export default {
  id: "safe-cracker",
  name: "Safe Cracker",
  tagline: "Read the clues, open the safe in one try",
  howTo: "Every clue is about the secret combination. Each row of numbers is a guess someone tried, with how close it got. Work out the combination, then open the safe. You only get one try. Tap a clue to grey it out once you've used it.",
  color: "#c5cfe0",
  levels,
  start,
};
