import levels from "./number-sequences-levels.js";

const MAX_DIGITS = 7;

function start(el, level, { onStatus, onWin }) {
  let entry = "";
  let done = false;
  const wrong = new Set();

  const row = document.createElement("div");
  row.className = "sequence";
  for (const number of level.show) {
    const tile = document.createElement("span");
    tile.className = "number";
    tile.textContent = number;
    row.append(tile);
  }
  const answer = document.createElement("span");
  answer.className = "number answer";
  row.append(answer);

  const clue = document.createElement("p");
  clue.className = "clue";
  clue.setAttribute("aria-live", "polite");

  const pad = document.createElement("div");
  pad.className = "keypad";
  const addKey = (label, action, name) => {
    const key = document.createElement("button");
    key.type = "button";
    key.textContent = label;
    if (name) key.setAttribute("aria-label", name);
    key.addEventListener("mousedown", (e) => e.preventDefault()); // keeps Enter free for checking
    key.addEventListener("click", action);
    pad.append(key);
    return key;
  };
  for (const digit of "123456789") addKey(digit, () => type(digit));
  addKey("⌫", erase, "Delete last digit");
  addKey("0", () => type("0"));
  const checkKey = addKey("Check", check);
  checkKey.className = "check";

  el.append(row, clue, pad);

  function draw() {
    answer.textContent = entry || "?";
    answer.setAttribute("aria-label", entry ? `Your answer: ${entry}` : "Missing number");
    checkKey.disabled = !entry;
  }

  function type(digit) {
    if (done || entry.length >= MAX_DIGITS) return;
    entry = entry === "0" ? digit : entry + digit;
    draw();
  }

  function erase() {
    if (done) return;
    entry = entry.slice(0, -1);
    draw();
  }

  function check() {
    if (done || !entry) return;
    const guess = Number(entry);
    if (guess !== level.answer) {
      wrong.add(guess); // repeating a wrong answer doesn't cost another try
      onStatus(`${guess} isn't it. Try again.`);
      entry = "";
      draw();
      return;
    }
    done = true;
    pad.hidden = true;
    answer.classList.add("right");
    clue.textContent = level.rule;
    const tries = wrong.size + 1;
    onWin({
      stars: Math.max(1, 4 - tries),
      message: `Solved in ${tries} ${tries === 1 ? "try" : "tries"}`,
      tip: "3 stars needs a first try.",
    });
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
  onStatus("What comes next?");
  return {
    hint() {
      if (done || clue.textContent) return false;
      clue.textContent = level.hint;
      return true;
    },
  };
}

export default {
  id: "number-sequences",
  name: "Number Sequences",
  tagline: "Spot the rule, find what's next",
  howTo: "The numbers follow a rule. Work it out, then enter the number that comes next.",
  color: "#8fd0ff",
  levels,
  start,
};
