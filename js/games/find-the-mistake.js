import levels from "./find-the-mistake-levels.js";

const TRIES = 3;
const NTH = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

function make(tag, className, parent, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  parent?.append(el);
  return el;
}

function start(el, level, { onStatus, onWin, onLose }) {
  let chosen = null, entry = "", misses = 0, shown = 0, done = false;
  const ruledOut = new Set(); // numbers already shown to fit

  const row = make("div", "sequence mistake-row", el);
  const tiles = level.show.map((n, i) => {
    const b = make("button", "number", row, n);
    b.type = "button";
    b.addEventListener("click", () => choose(i));
    return b;
  });
  const fix = make("p", "mistake-fix", el);
  const pad = make("div", "keypad", el);
  const addKey = (label, action, name) => {
    const key = make("button", "", pad, label);
    key.type = "button";
    if (name) key.setAttribute("aria-label", name);
    key.addEventListener("mousedown", (e) => e.preventDefault());
    key.addEventListener("click", action);
    return key;
  };
  for (const d of "123456789") addKey(d, () => type(d));
  addKey("⌫", erase, "Delete last digit");
  addKey("0", () => type("0"));
  const checkKey = addKey("Check", check);
  checkKey.className = "check";
  const clue = make("p", "clue", el);
  clue.setAttribute("aria-live", "polite");

  function draw() {
    tiles.forEach((t, i) => {
      t.classList.toggle("picked", i === chosen);
      t.classList.toggle("fits", ruledOut.has(i));
      t.setAttribute("aria-pressed", String(i === chosen));
      t.setAttribute("aria-label", `${NTH[i]} number, ${level.show[i]}${ruledOut.has(i) ? ", fits the pattern" : ""}`);
    });
    fix.textContent = chosen === null ? "Tap the number that's wrong"
      : entry ? `Change ${level.show[chosen]} to ${entry}` : `What should ${level.show[chosen]} be? Type the right number.`;
    checkKey.disabled = chosen === null || !entry;
  }

  function choose(i) {
    if (done) return;
    chosen = i;
    entry = "";
    draw();
  }

  function type(d) {
    if (done || chosen === null || entry.length >= 4) return;
    entry = entry === "0" ? d : entry + d;
    draw();
  }

  function erase() {
    if (done) return;
    entry = entry.slice(0, -1);
    draw();
  }

  function check() {
    if (done || chosen === null || !entry) return;
    const value = Number(entry);
    if (chosen === level.wrong && value === level.answer) {
      done = true;
      pad.hidden = true;
      fix.hidden = true;
      tiles.forEach((t) => { t.disabled = true; });
      tiles[level.wrong].textContent = level.answer;
      tiles[level.wrong].className = "number answer right";
      clue.textContent = `${level.show[level.wrong]} should be ${level.answer}. ${level.rule}`;
      const tries = misses + 1;
      onWin({ stars: Math.max(1, 4 - tries), message: `Fixed in ${tries} ${tries === 1 ? "try" : "tries"}`, tip: "3 stars needs a first try." });
      return;
    }
    misses++;
    const said = chosen === level.wrong
      ? `That's the wrong number, but ${value} isn't the fix.`
      : `The ${NTH[chosen]} number fits the pattern.`;
    if (chosen !== level.wrong) ruledOut.add(chosen);
    if (misses >= TRIES) {
      done = true;
      pad.hidden = fix.hidden = true;
      tiles.forEach((t) => { t.disabled = true; });
      tiles[level.wrong].className = "number answer";
      tiles[level.wrong].textContent = level.answer;
      clue.textContent = `The ${NTH[level.wrong]} number should have been ${level.answer}. ${level.rule}`;
      onLose(`${said} Out of tries.`);
      return;
    }
    if (chosen !== level.wrong) chosen = null;
    entry = "";
    draw();
    onStatus(`${said} ${TRIES - misses} ${TRIES - misses === 1 ? "try" : "tries"} left.`);
  }

  function onKey(e) {
    if (!el.isConnected || done) return document.removeEventListener("keydown", onKey);
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^\d$/.test(e.key)) type(e.key);
    else if (e.key === "Backspace") erase();
    else if (e.key === "Enter" && e.target === document.body) check();
  }
  document.addEventListener("keydown", onKey);

  draw();
  onStatus("One number breaks the pattern. Find it and fix it.");
  return {
    hint() {
      if (done || shown >= 2) return false;
      shown++;
      if (shown === 1) clue.textContent = level.hint;
      else {
        clue.textContent = `The mistake is the ${NTH[level.wrong]} number.`;
        tiles[level.wrong].classList.add("hinted");
      }
      return true;
    },
  };
}

export default {
  id: "find-the-mistake",
  name: "Find the Mistake",
  howTo: "These numbers follow a pattern, but one of them is wrong. Tap it, then type what it should be. You have 3 tries.",
  color: "#8fd0ff",
  levels,
  start,
};
