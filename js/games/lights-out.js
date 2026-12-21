import levels from "./lights-out-levels.js";

// The lights that change when light i is tapped: itself and its direct neighbors.
export function affected(i, n) {
  const row = Math.floor(i / n), col = i % n;
  const out = [i];
  if (row > 0) out.push(i - n);
  if (row < n - 1) out.push(i + n);
  if (col > 0) out.push(i - 1);
  if (col < n - 1) out.push(i + 1);
  return out;
}

// Finds the shortest list of taps that turns everything off, or null if impossible.
// Tap order never matters and tapping twice cancels out, so each light is tapped 0 or 1
// times. That makes the board a set of on/off equations we can solve directly.
export function solve(cells, n) {
  const size = n * n;
  const rows = cells.map((lit, i) => {
    const row = new Uint8Array(size + 1);
    for (const j of affected(i, n)) row[j] = 1;
    row[size] = lit ? 1 : 0;
    return row;
  });
  const pivots = [], free = [];
  for (let col = 0; col < size; col++) {
    const at = pivots.length;
    const found = rows.findIndex((r, i) => i >= at && r[col]);
    if (found < 0) { free.push(col); continue; }
    [rows[at], rows[found]] = [rows[found], rows[at]];
    rows.forEach((r, i) => {
      if (i !== at && r[col]) for (let k = 0; k <= size; k++) r[k] ^= rows[at][k];
    });
    pivots.push(col);
  }
  if (rows.slice(pivots.length).some((r) => r[size])) return null;

  // Some boards have several solutions. Try each one and keep the shortest.
  let best = null;
  for (let choice = 0; choice < 2 ** free.length; choice++) {
    const taps = free.filter((_, k) => (choice >> k) & 1);
    const chosen = new Set(taps);
    pivots.forEach((col, i) => {
      let v = rows[i][size];
      for (const f of chosen) v ^= rows[i][f];
      if (v) taps.push(col);
    });
    if (!best || taps.length < best.length) best = taps;
  }
  return best;
}

const count = (moves) => `${moves} ${moves === 1 ? "move" : "moves"}`;

function start(el, level, { onStatus, onWin }) {
  const n = level.rows.length;
  const first = level.rows.join("").split("").map((c) => c === "#");
  const par = solve(first, n).length;
  let cells = [...first];
  let history = [];
  let done = false;

  const board = document.createElement("div");
  board.className = "lights";
  board.style.setProperty("--n", n);
  const buttons = cells.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "light";
    b.addEventListener("click", () => tap(i));
    board.append(b);
    return b;
  });
  el.append(board);

  function draw() {
    buttons.forEach((b, i) => {
      b.classList.toggle("on", cells[i]);
      b.classList.remove("hinted");
      b.setAttribute("aria-label",
        `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}, ${cells[i] ? "on" : "off"}`);
    });
    onStatus(`${count(history.length)}, 3 stars in ${par}`);
  }

  function flip(i) {
    for (const j of affected(i, n)) cells[j] = !cells[j];
  }

  function tap(i) {
    if (done) return;
    flip(i);
    history.push(i);
    draw();
    if (cells.every((lit) => !lit)) {
      done = true;
      const moves = history.length;
      const stars = moves <= par ? 3 : moves <= Math.ceil(par * 1.5) + 1 ? 2 : 1;
      onWin({ stars, message: `Solved in ${count(moves)}`, tip: `3 stars needs ${par}.` });
    }
  }

  draw();
  return {
    undo() {
      if (done || !history.length) return;
      flip(history.pop());
      draw();
    },
    restart() {
      cells = [...first];
      history = [];
      done = false;
      draw();
    },
    // Returns true if a hint was shown.
    hint() {
      if (done) return false;
      const next = solve(cells, n)[0];
      if (buttons[next].classList.contains("hinted")) return false;
      buttons[next].classList.add("hinted");
      return true;
    },
  };
}

export default {
  id: "lights-out",
  name: "Lights Out",
  tagline: "Turn off every light",
  howTo: "Tap a light to flip it and the lights directly above, below, left and right. Turn them all off.",
  color: "#ffc857",
  levels,
  start,
};
