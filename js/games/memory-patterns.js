import levels from "./memory-patterns-levels.js";

const TRIES = 3;

function describe({ length, together, reverse, mirror, turn, decoys }) {
  const first = together ? `Remember the ${length} tiles that light up together.`
    : `Remember the ${length} tiles that light up, in order.`;
  const twists = [];
  if (decoys) twists.push("Ignore the ones marked ✕.");
  if (turn) twists.push("The board will turn before you tap, and the pattern turns with it.");
  if (mirror) twists.push("Tap the mirror image, with left and right swapped.");
  if (reverse) twists.push("Tap them in reverse order.");
  return [first, ...twists].join(" ");
}

// Picks different random tiles. steps includes decoys; pattern is only the real ones.
export function makePattern({ size, length, mirror, decoys = 0 }) {
  const flip = (i) => i - (i % size) + (size - 1 - (i % size));
  for (;;) {
    const bag = [...Array(size * size).keys()];
    const draw = () => bag.splice(Math.floor(Math.random() * bag.length), 1)[0];
    const steps = Array.from({ length }, () => ({ tile: draw(), decoy: false }));
    for (let i = 0; i < decoys; i++) {
      steps.splice(Math.floor(Math.random() * (steps.length + 1)), 0, { tile: draw(), decoy: true });
    }
    const pattern = steps.filter((s) => !s.decoy).map((s) => s.tile);
    // A mirrored pattern has to look different from the original, or there's no twist.
    if (mirror && pattern.filter((t) => flip(t) !== t).length < length - 1) continue;
    return { steps, answer: mirror ? pattern.map(flip) : pattern };
  }
}

function start(el, level, { onStatus, onWin, onLose }) {
  const { size, together, reverse, turn, beat } = level;
  const { steps, answer } = makePattern(level);
  const wanted = reverse ? [...answer].reverse() : answer;
  let phase = "ready"; // then "showing", "tapping" or "done"
  let misses = 0;
  let tapped = [];

  const board = document.createElement("div");
  board.className = "memory";
  board.style.setProperty("--n", size);
  const tiles = Array.from({ length: size * size }, (_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tile";
    b.setAttribute("aria-label", `Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}`);
    b.addEventListener("click", () => tap(i));
    board.append(b);
    return b;
  });
  const clue = document.createElement("p");
  clue.className = "clue";
  clue.textContent = describe(level);
  const go = document.createElement("button");
  go.type = "button";
  go.className = "check-answer";
  go.addEventListener("click", show);
  el.append(clue, board, go);

  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  const clearTiles = () => tiles.forEach((t) => { t.className = "tile"; });

  function ready(text, label) {
    phase = "ready";
    onStatus(text);
    go.textContent = label;
    go.hidden = false;
    tiles.forEach((t) => { t.disabled = true; });
  }

  async function show() {
    if (phase !== "ready" && phase !== "tapping") return;
    phase = "showing";
    go.hidden = true;
    tapped = [];
    clearTiles();
    board.classList.remove("turned");
    tiles.forEach((t) => { t.disabled = true; });
    onStatus("Watch");
    await pause(700);
    if (together) {
      steps.forEach((s) => tiles[s.tile].classList.add(s.decoy ? "decoy" : "lit"));
      await pause(beat * 3);
      clearTiles();
    } else {
      for (const s of steps) {
        if (!el.isConnected) return; // the player left
        const mark = s.decoy ? "decoy" : "lit";
        tiles[s.tile].classList.add(mark);
        await pause(beat);
        tiles[s.tile].classList.remove(mark);
        await pause(250);
      }
    }
    if (!el.isConnected) return;
    if (turn) {
      onStatus("The board is turning");
      await pause(300);
      board.classList.add("turned");
      await pause(900);
    }
    phase = "tapping";
    tiles.forEach((t) => { t.disabled = false; });
    prompt();
  }

  function prompt() {
    const left = wanted.length - tapped.length;
    onStatus(`Your turn${reverse ? ", last one first" : ""}${level.mirror ? ", mirrored" : ""}: ${left} to go`);
  }

  function tap(i) {
    if (phase !== "tapping" || tapped.includes(i)) return;
    const right = together ? wanted.includes(i) : wanted[tapped.length] === i;
    if (!right) return miss(i);
    tapped.push(i);
    tiles[i].classList.add("found");
    if (!together) tiles[i].textContent = tapped.length;
    if (tapped.length < wanted.length) return prompt();
    phase = "done";
    clue.textContent = "";
    const tries = misses + 1;
    onWin({
      stars: Math.max(1, 4 - tries),
      message: `Remembered in ${tries} ${tries === 1 ? "try" : "tries"}`,
      tip: "3 stars needs a first try.",
    });
  }

  function miss(i) {
    misses++;
    tiles[i].classList.add("wrong");
    tiles.forEach((t) => { t.textContent = ""; });
    if (misses >= TRIES) {
      phase = "done";
      wanted.forEach((t, k) => {
        tiles[t].className = "tile found";
        if (!together) tiles[t].textContent = k + 1;
      });
      clue.textContent = "This was the pattern. You'll get a new one next time.";
      onLose("Out of tries");
      return;
    }
    const left = TRIES - misses;
    ready(`Not that one. ${left} ${left === 1 ? "try" : "tries"} left.`, "Watch it again");
  }

  ready("Ready when you are", "Show the pattern");
  return {
    hintLabel: "Replay",
    // Shows the pattern again without costing a try.
    hint() {
      if (phase !== "tapping") return false;
      tiles.forEach((t) => { t.textContent = ""; });
      show();
      return true;
    },
  };
}

export default {
  id: "memory-patterns",
  name: "Memory Patterns",
  tagline: "Watch closely, then repeat it",
  howTo: "Some tiles will light up. Remember them, then tap them. You have 3 tries. Replay shows the pattern again, but limits you to 2 stars.",
  color: "#ff9ed8",
  levels,
  start,
};
