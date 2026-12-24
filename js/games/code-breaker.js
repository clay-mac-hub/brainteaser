import levels from "./code-breaker-levels.js";

// The symbols on the safe's metal tiles. Each has its own picture in img/safe.
export const SYMBOLS = ["key", "dial", "padlock", "wheel", "gear", "keyhole", "hourglass", "compass"];

// placed: right symbol in the right spot. misplaced: right symbol in a different spot.
export function score(guess, code) {
  let placed = 0, shared = 0;
  const left = new Array(SYMBOLS.length).fill(0);
  for (let i = 0; i < code.length; i++) {
    if (guess[i] === code[i]) placed++;
    left[code[i]]++;
  }
  for (const c of guess) if (left[c]-- > 0) shared++;
  return { placed, misplaced: shared - placed };
}

export function makeCode({ length, colors, repeats }) {
  const bag = [...Array(colors).keys()];
  return Array.from({ length }, () => {
    const at = Math.floor(Math.random() * bag.length);
    return repeats ? bag[at] : bag.splice(at, 1)[0];
  });
}

function make(tag, className, parent, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  parent?.append(el);
  return el;
}

// Shows a symbol on an element (a tile, or the middle of a dial), or nothing.
function show(el, id) {
  el.classList.remove(...SYMBOLS.map((name) => `sym-${name}`));
  if (id != null) el.classList.add(`sym-${SYMBOLS[id]}`);
}

function start(el, level, { onStatus, onWin, onLose, below }) {
  const code = makeCode(level);
  const tried = new Set();
  let slots = new Array(level.length).fill(null);
  let locked = -1; // the dial revealed by a hint
  let done = false;

  // The combination dials. Tapping a filled one empties it.
  const dials = make("div", "dials", el);
  dials.style.setProperty("--n", level.length);
  const dialButtons = slots.map((_, i) => {
    const b = make("button", "dial", dials);
    b.type = "button";
    make("i", "", b);
    b.addEventListener("click", () => {
      if (done || i === locked) return;
      slots[i] = null;
      draw();
    });
    return b;
  });
  const clue = make("p", "clue", el, level.repeats ? "Symbols can repeat." : "No symbol repeats.");
  clue.setAttribute("aria-live", "polite");

  // The symbol tiles. Tapping one puts its symbol in the first empty dial.
  // Rows of 3, or of 2 for 4 symbols, or of 4 (smaller tiles) for 7 or 8.
  const palette = make("div", level.colors === 4 ? "palette two" : level.colors > 6 ? "palette four" : "palette", el);
  const tiles = SYMBOLS.slice(0, level.colors).map((name, id) => {
    const b = make("button", "sym", palette);
    b.type = "button";
    b.setAttribute("aria-label", name);
    show(b, id);
    b.addEventListener("click", () => {
      const at = slots.indexOf(null);
      if (done || at < 0) return;
      slots[at] = id;
      draw();
    });
    return b;
  });

  const keys = make("div", "guess-keys", el);
  const clear = make("button", "clear", keys, "Clear");
  const submit = make("button", "check", keys, "Check");
  clear.type = submit.type = "button";
  clear.addEventListener("click", () => { emptySlots(); draw(); });
  submit.addEventListener("click", check);

  // Past guesses, newest first, each on its own plate.
  const log = make("div", "guess-log", null);
  log.setAttribute("role", "table");
  log.setAttribute("aria-label", "Your guesses");
  log.style.setProperty("--n", level.length);
  const head = make("div", "guess-head", log);
  head.setAttribute("role", "row");
  for (const title of ["Your guesses", "Right spot", "Wrong spot"]) make("span", "", head, title).setAttribute("role", "columnheader");

  function emptySlots() {
    slots = slots.map((_, i) => (i === locked ? code[i] : null));
  }

  function draw() {
    dialButtons.forEach((b, i) => {
      show(b.firstChild, slots[i]);
      b.classList.toggle("filled", slots[i] !== null);
      b.classList.toggle("locked", i === locked);
      b.setAttribute("aria-label", `Dial ${i + 1}: ${slots[i] === null ? "empty" : SYMBOLS[slots[i]]}`);
    });
    const full = !slots.includes(null);
    tiles.forEach((b, id) => {
      const used = !level.repeats && slots.includes(id);
      b.classList.toggle("used", used);
      b.disabled = full || used;
    });
    submit.disabled = !full;
  }

  function progress() {
    const left = level.guesses - tried.size;
    onStatus(`${left} ${left === 1 ? "guess" : "guesses"} left, 3 stars in ${level.three}`);
  }

  function addToLog(guess, { placed, misplaced }) {
    if (!log.isConnected) below.append(log);
    const row = document.createElement("div");
    row.className = "guess-row";
    row.setAttribute("role", "row");
    const cell = make("span", "guess-syms", row);
    cell.setAttribute("role", "cell");
    cell.setAttribute("aria-label", guess.map((id) => SYMBOLS[id]).join(", "));
    for (const id of guess) show(make("i", "", cell), id);
    for (const n of [placed, misplaced]) make("b", "", row, n).setAttribute("role", "cell");
    head.after(row); // newest first
  }

  function check() {
    if (done || slots.includes(null)) return;
    const key = slots.join();
    if (tried.has(key)) {
      onStatus("You already tried that one.");
      return;
    }
    tried.add(key);
    const result = score(slots, code);
    addToLog(slots, result);

    if (result.placed === code.length) {
      finish("Cracked!");
      const used = tried.size;
      onWin({
        stars: used <= level.three ? 3 : used <= level.three + 1 ? 2 : 1,
        message: `Cracked in ${used} ${used === 1 ? "guess" : "guesses"}`,
        tip: `3 stars needs ${level.three}.`,
      });
    } else if (tried.size >= level.guesses) {
      slots = [...code];
      finish("This was the code.");
      onLose("Out of guesses. Next time is a new code.");
    } else {
      emptySlots();
      draw();
      progress();
    }
  }

  function finish(text) {
    done = true;
    draw();
    palette.hidden = keys.hidden = true;
    clue.textContent = text;
  }

  draw();
  progress();
  return {
    // Reveals one dial, choosing one the player hasn't filled in correctly. It stays filled in.
    hint() {
      if (done || locked >= 0) return false;
      const unsure = code.map((_, i) => i).filter((i) => slots[i] !== code[i]);
      if (!unsure.length) return false;
      locked = unsure[Math.floor(Math.random() * unsure.length)];
      if (!level.repeats) slots = slots.map((id) => (id === code[locked] ? null : id));
      slots[locked] = code[locked];
      clue.textContent = `Dial ${locked + 1}: the ${SYMBOLS[code[locked]]}.`;
      draw();
      return true;
    },
  };
}

export default {
  id: "code-breaker",
  name: "Code Breaker",
  tagline: "Crack the hidden symbol code",
  howTo: "Tap the tiles to set the dials, then Check. After each guess you learn how many symbols are in the right spot, and how many belong in a different spot.",
  color: "#ff9d8a",
  theme: "safe",
  levels,
  start,
};
