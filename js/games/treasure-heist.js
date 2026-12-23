// Treasure Heist: the sliding-block puzzle, dressed as a temple with a gold cart to steal.
// The levels and rules files keep their old Sliding Blocks names. Puzzles are drawn mirrored,
// so the cart leaves by the tunnel on the left; inside, block A still heads for the right edge.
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
    wall.style.cssText = `--x: ${SIZE - 1 - (w % SIZE)}; --y: ${Math.floor(w / SIZE)}`;
    board.append(wall);
  }
  const clue = document.createElement("p");
  clue.className = "clue";
  clue.setAttribute("aria-live", "polite");

  const buttons = puzzle.blocks.map((block, i) => {
    const b = document.createElement("button");
    b.type = "button";
    // Every other stone carries the carved square, as in the painting.
    b.className = `block ${block.across ? "across" : "down"} len${block.length}${i === 0 ? " main" : i % 2 ? " mark" : ""}`;
    b.style.setProperty("--w", block.across ? block.length : 1);
    b.style.setProperty("--h", block.across ? 1 : block.length);
    b.addEventListener("pointerdown", (e) => grab(e, i));
    b.addEventListener("pointermove", move);
    b.addEventListener("pointerup", drop);
    b.addEventListener("pointercancel", drop);
    b.addEventListener("keydown", (e) => {
      // Across blocks are drawn mirrored, so the left arrow moves them toward the right edge.
      const step = (block.across ? { ArrowLeft: 1, ArrowRight: -1 } : { ArrowUp: -1, ArrowDown: 1 })[e.key];
      if (!step || done) return;
      e.preventDefault();
      const [low, high] = reach(puzzle, places, i);
      slide(i, Math.min(high, Math.max(low, places[i] + step)));
    });
    board.append(b);
    return b;
  });
  el.append(frame, clue);

  // Drawn mirrored left to right: the right edge of the puzzle is the left side of the screen.
  function place(i, at) {
    const { across, line, length } = puzzle.blocks[i];
    buttons[i].style.setProperty("--x", across ? SIZE - at - length : SIZE - 1 - line);
    buttons[i].style.setProperty("--y", across ? line : at);
  }

  function draw() {
    puzzle.blocks.forEach((block, i) => {
      place(i, places[i]);
      buttons[i].classList.remove("hinted");
      buttons[i].setAttribute("aria-label",
        `${i === 0 ? "Gold cart" : `Stone ${block.name}`}, slides ${block.across ? "left and right" : "up and down"}, ` +
        `row ${(block.across ? block.line : places[i]) + 1}, column ${(block.across ? SIZE - places[i] - block.length : SIZE - 1 - block.line) + 1}`);
    });
    clue.textContent = puzzle.walls.length ? "Carved temple blocks never move." : "";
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
    const by = (now - drag.from) / cell;
    drag.at = Math.min(drag.high, Math.max(drag.low, places[drag.i] + (puzzle.blocks[drag.i].across ? -by : by)));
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
      message: `Escaped in ${count(used)}`,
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
      const way = puzzle.blocks[block].across ? (by < 0 ? "right" : "left") : by < 0 ? "up" : "down";
      buttons[block].classList.add("hinted");
      clue.textContent = `Slide the glowing ${block === 0 ? "cart" : "stone"} ${way} ${Math.abs(by)} ${Math.abs(by) === 1 ? "space" : "spaces"}.`;
      hinted = true;
      return true;
    },
  };
}

export default {
  id: "treasure-heist",
  name: "Treasure Heist",
  tagline: "Slide the stones, steal the gold",
  howTo: "Drag the stones out of the way so the gold cart can roll out through the tunnel on the left. Stones only move along their length. Sliding one any distance counts as one move.",
  color: "#e2b65a",
  theme: "heist", // the play screen is drawn as the temple (see css)
  adopt: [["sliding-blocks", 0]], // keep stars won when this game was Sliding Blocks
  levels,
  start,
};
