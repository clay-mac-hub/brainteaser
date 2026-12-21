import levels from "./sliding-blocks-levels.js";
import { SIZE, isSolved, load, reach, solve } from "./sliding-blocks-rules.js";

const count = (moves) => `${moves} ${moves === 1 ? "move" : "moves"}`;

function start(el, level, { onStatus, onWin }) {
  const puzzle = load(level.rows);
  const best = solve(puzzle, puzzle.start).length;
  // The very shortest solution is hard to find on long levels, so allow a little slack.
  const three = best + Math.floor(best / 6);
  let places = [...puzzle.start];
  let history = []; // { block, from }, with repeated slides of one block counted once
  let drag = null;
  let done = false;
  let hinted = false;

  const frame = document.createElement("div");
  frame.className = "yard";
  const board = document.createElement("div");
  board.className = "yard-inside";
  frame.append(board);
  for (const w of puzzle.walls) {
    const wall = document.createElement("span");
    wall.className = "wall";
    wall.style.cssText = `--x: ${w % SIZE}; --y: ${Math.floor(w / SIZE)}`;
    board.append(wall);
  }
  const clue = document.createElement("p");
  clue.className = "clue";
  clue.setAttribute("aria-live", "polite");

  const buttons = puzzle.blocks.map((block, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `block ${block.across ? "across" : "down"}${i === 0 ? " main" : ""}`;
    b.style.setProperty("--w", block.across ? block.length : 1);
    b.style.setProperty("--h", block.across ? 1 : block.length);
    if (i === 0) b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12 12 3v5.500H2v7h10V21z"/></svg>';
    b.addEventListener("pointerdown", (e) => grab(e, i));
    b.addEventListener("pointermove", move);
    b.addEventListener("pointerup", drop);
    b.addEventListener("pointercancel", drop);
    b.addEventListener("keydown", (e) => {
      const step = (block.across ? { ArrowLeft: -1, ArrowRight: 1 } : { ArrowUp: -1, ArrowDown: 1 })[e.key];
      if (!step || done) return;
      e.preventDefault();
      const [low, high] = reach(puzzle, places, i);
      slide(i, Math.min(high, Math.max(low, places[i] + step)));
    });
    board.append(b);
    return b;
  });
  el.append(frame, clue);

  function place(i, at) {
    const { across, line } = puzzle.blocks[i];
    buttons[i].style.setProperty("--x", across ? at : line);
    buttons[i].style.setProperty("--y", across ? line : at);
  }

  function draw() {
    puzzle.blocks.forEach((block, i) => {
      place(i, places[i]);
      buttons[i].classList.remove("hinted");
      buttons[i].setAttribute("aria-label",
        `${i === 0 ? "Main block" : `Block ${block.name}`}, slides ${block.across ? "left and right" : "up and down"}, ` +
        `row ${(block.across ? block.line : places[i]) + 1}, column ${(block.across ? places[i] : block.line) + 1}`);
    });
    clue.textContent = puzzle.walls.length ? "Striped squares are walls. They never move." : "";
    hinted = false;
    onStatus(`${count(history.length)}, 3 stars in ${three}`);
  }

  function grab(e, i) {
    if (done || drag) return;
    const [low, high] = reach(puzzle, places, i);
    drag = { i, low, high, id: e.pointerId, from: puzzle.blocks[i].across ? e.clientX : e.clientY, at: places[i] };
    buttons[i].setPointerCapture(e.pointerId);
    buttons[i].classList.add("held");
  }

  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const now = puzzle.blocks[drag.i].across ? e.clientX : e.clientY;
    const cell = board.clientWidth / SIZE;
    drag.at = Math.min(drag.high, Math.max(drag.low, places[drag.i] + (now - drag.from) / cell));
    place(drag.i, drag.at);
  }

  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { i, at } = drag;
    drag = null;
    buttons[i].classList.remove("held");
    slide(i, Math.round(at));
  }

  function slide(i, to) {
    if (to === places[i]) return place(i, to);
    const last = history[history.length - 1];
    if (last?.block !== i) history.push({ block: i, from: places[i] });
    else if (last.from === to) history.pop(); // put back where it was
    places[i] = to;
    draw();
    if (!isSolved(puzzle, places)) return;
    done = true;
    clue.textContent = "";
    buttons[0].classList.add("out");
    const used = history.length;
    onWin({
      stars: used <= three ? 3 : used <= Math.ceil(three * 1.3) ? 2 : 1,
      message: `Freed in ${count(used)}`,
      tip: `3 stars needs ${three}.`,
    });
  }

  draw();
  return {
    undo() {
      if (done || !history.length) return;
      const { block, from } = history.pop();
      places[block] = from;
      draw();
    },
    restart() {
      if (done) return;
      places = [...puzzle.start];
      history = [];
      draw();
    },
    hint() {
      if (done || hinted) return false;
      const { block, to } = solve(puzzle, places)[0];
      const by = to - places[block];
      const way = puzzle.blocks[block].across ? (by < 0 ? "left" : "right") : by < 0 ? "up" : "down";
      buttons[block].classList.add("hinted");
      clue.textContent = `Slide the outlined block ${way} ${Math.abs(by)} ${Math.abs(by) === 1 ? "space" : "spaces"}.`;
      hinted = true;
      return true;
    },
  };
}

export default {
  id: "sliding-blocks",
  name: "Sliding Blocks",
  tagline: "Clear a path to the exit",
  howTo: "Drag blocks out of the way so the one with the arrow can slide out on the right. Blocks only move along their length. Sliding one any distance counts as one move.",
  color: "#d6e86a",
  levels,
  start,
};
