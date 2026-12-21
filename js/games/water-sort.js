import levels from "./water-sort-levels.js";
import { TOKENS, paint } from "./tokens.js";
import { CAPACITY, canPour, isComplete, isSolved, pour, solve, usefulMoves } from "./water-sort-rules.js";

const idOf = (letter) => letter.charCodeAt(0) - 97;
const pours = (n) => `${n} ${n === 1 ? "pour" : "pours"}`;

function start(el, level, { onStatus, onWin }) {
  let tubes = [...level.tubes];
  let history = []; // earlier positions, for undo
  let picked = -1;
  let done = false;
  // The very shortest solution is hard to find on big levels, so allow a little slack.
  const best = solve(tubes).moves.length;
  const three = best + Math.floor(best / 6);

  const rack = document.createElement("div");
  rack.className = "rack";
  rack.style.setProperty("--cols", tubes.length <= 5 ? tubes.length : Math.ceil(tubes.length / 2));
  const buttons = tubes.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tube";
    b.addEventListener("click", () => tap(i));
    rack.append(b);
    return b;
  });
  const clue = document.createElement("p");
  clue.className = "clue";
  clue.setAttribute("aria-live", "polite");
  el.append(rack, clue);

  function draw() {
    buttons.forEach((b, i) => {
      const layers = [...tubes[i]].map((letter) => {
        const layer = document.createElement("span");
        layer.className = "layer";
        paint(layer, idOf(letter));
        return layer;
      });
      b.replaceChildren(...layers);
      b.classList.toggle("picked", i === picked);
      b.classList.toggle("complete", isComplete(tubes[i]));
      b.classList.remove("hinted");
      b.setAttribute("aria-pressed", i === picked);
      const names = [...tubes[i]].reverse().map((letter) => TOKENS[idOf(letter)].name);
      b.setAttribute("aria-label", `Tube ${i + 1}, ${names.length ? `top to bottom: ${names.join(", ")}` : "empty"}`);
    });
  }

  function progress() {
    clue.textContent = "";
    if (!usefulMoves(tubes).length) onStatus("No useful pours left. Undo or restart.");
    else onStatus(`${pours(history.length)}, 3 stars in ${three}`);
  }

  function tap(i) {
    if (done) return;
    if (picked >= 0 && canPour(tubes, picked, i)) {
      history.push(tubes);
      tubes = pour(tubes, picked, i);
      picked = -1;
      draw();
      if (isSolved(tubes)) return win();
      progress();
      return;
    }
    // Otherwise pick this tube up, or put it back down.
    picked = i === picked || !tubes[i] || isComplete(tubes[i]) ? -1 : i;
    draw();
  }

  function win() {
    done = true;
    clue.textContent = "";
    const used = history.length;
    onWin({
      stars: used <= three ? 3 : used <= Math.ceil(three * 1.3) ? 2 : 1,
      message: `Sorted in ${pours(used)}`,
      tip: `3 stars needs ${three}.`,
    });
  }

  draw();
  progress();
  return {
    undo() {
      if (done || !history.length) return;
      tubes = history.pop();
      picked = -1;
      draw();
      progress();
    },
    restart() {
      if (done) return;
      tubes = [...level.tubes];
      history = [];
      picked = -1;
      draw();
      progress();
    },
    // Shows the next pour, or how far back to go if this position can't be won.
    hint() {
      if (done || clue.textContent) return false;
      const found = solve(tubes, { weight: 2 });
      if (!found) return false;
      picked = -1;
      draw();
      if (found.moves) {
        const [from, to] = found.moves[0];
        buttons[from].classList.add("hinted");
        buttons[to].classList.add("hinted");
        clue.textContent = `Pour tube ${from + 1} into tube ${to + 1}.`;
        return true;
      }
      let back = 1;
      while (!solve(history[history.length - back], { weight: 2 })?.moves) back++;
      clue.textContent = `This can't be solved from here. Undo ${pours(back)} to get back on track.`;
      return true;
    },
  };
}

export default {
  id: "water-sort",
  name: "Water Sort",
  tagline: "Pour until every tube matches",
  howTo: `Tap a tube, then tap where to pour it. You can pour onto the same color or into an empty tube. Each tube holds ${CAPACITY} layers. Fill every tube with one color.`,
  color: "#a5e08f",
  levels,
  start,
};
