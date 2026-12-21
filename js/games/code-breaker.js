import levels from "./code-breaker-levels.js";

// Each color also has its own shape, so the game never depends on telling colors apart.
const TOKENS = [
  { name: "red circle", color: "#ff7b6b", shape: '<circle cx="12" cy="12" r="9"/>' },
  { name: "blue square", color: "#7db7ff", shape: '<rect x="4" y="4" width="16" height="16"/>' },
  { name: "yellow triangle", color: "#ffe066", shape: '<path d="M12 2 23 21H1z"/>' },
  { name: "green diamond", color: "#7ed97a", shape: '<path d="M12 1 23 12 12 23 1 12z"/>' },
  { name: "purple star", color: "#c39bff", shape: '<path d="m12 1 3.2 7.6 8.2.7-6.2 5.4 1.9 8L12 18.4l-7.1 4.3 1.9-8L.6 9.3l8.2-.7z"/>' },
  { name: "orange plus", color: "#ffab4a", shape: '<path d="M8.5 2h7v6.5H22v7h-6.5V22h-7v-6.5H2v-7h6.5z"/>' },
  { name: "pink heart", color: "#ff9ed8", shape: '<path d="M12 22C5 16 1 12 1 7.500a5.500 5.500 0 0 1 11-1.500 5.500 5.500 0 0 1 11 1.500C23 12 19 16 12 22z"/>' },
  { name: "teal moon", color: "#55d6c9", shape: '<path d="M15 1.500A11 11 0 1 0 22.500 16 9.500 9.500 0 0 1 15 1.500z"/>' },
];

// placed: right color in the right spot. misplaced: right color in a different spot.
export function score(guess, code) {
  let placed = 0, shared = 0;
  const left = new Array(TOKENS.length).fill(0);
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

function paint(el, id) {
  const token = TOKENS[id];
  el.classList.add("token");
  el.classList.toggle("empty", !token);
  el.style.setProperty("--c", token ? token.color : "");
  el.innerHTML = token ? `<svg viewBox="0 0 24 24" aria-hidden="true">${token.shape}</svg>` : "";
}

function start(el, level, { onStatus, onWin, onLose, below }) {
  const code = makeCode(level);
  const tried = new Set();
  let slots = new Array(level.length).fill(null);
  let locked = -1; // the spot revealed by a hint
  let done = false;

  const row = make("div", "guess", el);
  const slotButtons = slots.map((_, i) => {
    const b = make("button", "", row);
    b.type = "button";
    b.addEventListener("click", () => {
      if (done || i === locked) return;
      slots[i] = null;
      draw();
    });
    return b;
  });
  const clue = make("p", "clue", el, level.repeats ? "Colors can repeat." : "No color repeats.");
  clue.setAttribute("aria-live", "polite");

  const palette = make("div", "palette", el);
  const colorButtons = TOKENS.slice(0, level.colors).map((token, id) => {
    const b = make("button", "", palette);
    b.type = "button";
    b.setAttribute("aria-label", token.name);
    paint(b, id);
    b.addEventListener("click", () => {
      const at = slots.indexOf(null);
      if (done || at < 0) return;
      slots[at] = id;
      draw();
    });
    return b;
  });

  const keys = make("div", "guess-keys", el);
  const clear = make("button", "", keys, "Clear");
  const submit = make("button", "check", keys, "Check");
  clear.type = submit.type = "button";
  clear.addEventListener("click", () => { emptySlots(); draw(); });
  submit.addEventListener("click", check);

  const table = make("table", "history", null);
  const head = make("tr", "", make("thead", "", table));
  for (const title of ["Your guesses", "Right spot", "Wrong spot"]) make("th", "", head, title).scope = "col";
  const body = make("tbody", "", table);

  function emptySlots() {
    slots = slots.map((_, i) => (i === locked ? code[i] : null));
  }

  function draw() {
    slotButtons.forEach((b, i) => {
      paint(b, slots[i]);
      b.classList.toggle("locked", i === locked);
      b.setAttribute("aria-label", `Spot ${i + 1}: ${slots[i] === null ? "empty" : TOKENS[slots[i]].name}`);
    });
    const full = !slots.includes(null);
    colorButtons.forEach((b, id) => {
      b.disabled = full || (!level.repeats && slots.includes(id));
    });
    submit.disabled = !full;
  }

  function progress() {
    const left = level.guesses - tried.size;
    onStatus(`${left} ${left === 1 ? "guess" : "guesses"} left, 3 stars in ${level.three}`);
  }

  function addToHistory(guess, { placed, misplaced }) {
    if (!table.isConnected) below.append(table);
    const tr = document.createElement("tr");
    const cell = make("td", "", tr);
    const tokens = make("div", "guess", cell);
    tokens.setAttribute("role", "img");
    tokens.setAttribute("aria-label", guess.map((id) => TOKENS[id].name).join(", "));
    for (const id of guess) paint(make("span", "", tokens), id);
    make("td", "", tr, placed);
    make("td", "", tr, misplaced);
    body.prepend(tr); // newest first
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
    addToHistory(slots, result);

    if (result.placed === code.length) {
      finish("");
      const used = tried.size;
      onWin({
        stars: used <= level.three ? 3 : used <= level.three + 1 ? 2 : 1,
        message: `Cracked in ${used} ${used === 1 ? "guess" : "guesses"}`,
        tip: `3 stars needs ${level.three}.`,
      });
    } else if (tried.size >= level.guesses) {
      slots = [...code];
      finish("This was the code. You'll get a new one next time.");
      onLose("Out of guesses");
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
    // Reveals one spot, choosing one the player hasn't filled in correctly.
    hint() {
      if (done || locked >= 0) return false;
      const unsure = code.map((_, i) => i).filter((i) => slots[i] !== code[i]);
      if (!unsure.length) return false;
      locked = unsure[Math.floor(Math.random() * unsure.length)];
      if (!level.repeats) slots = slots.map((id) => (id === code[locked] ? null : id));
      slots[locked] = code[locked];
      clue.textContent = `Spot ${locked + 1} is the ${TOKENS[code[locked]].name}. It stays filled in for you.`;
      draw();
      return true;
    },
  };
}

export default {
  id: "code-breaker",
  name: "Code Breaker",
  tagline: "Crack the hidden color code",
  howTo: "Guess the hidden code. After each guess you learn how many colors are in the right spot, and how many belong in a different spot.",
  color: "#ff9d8a",
  levels,
  start,
};
