import levels from "./water-sort-levels.js";
import { TOKENS, paint } from "./tokens.js";
import { CAPACITY, canPick, canPour, isComplete, isLocked, isSolved, load, pour, solve, usefulMoves } from "./water-sort-rules.js";

const idOf = (letter) => letter.charCodeAt(0) - 97;
const nameOf = (letter) => TOKENS[idOf(letter)].name;
const pours = (n) => `${n} ${n === 1 ? "pour" : "pours"}`;

const PADLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M6 10V8a6 6 0 0 1 12 0v2h1.500v12h-15V10zm3 0h6V8a3 3 0 0 0-6 0z"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 21 12h-5.500v10h-7V12H3z"/></svg>';

// The sign under a special tube.
function sign(rule, locked) {
  const el = document.createElement("span");
  el.className = "sign";
  if (rule.exit) el.innerHTML = ARROW;
  if (rule.lock) el.innerHTML = locked ? PADLOCK : "";
  const letter = rule.only || (locked && rule.lock);
  if (letter) {
    const token = document.createElement("span");
    paint(token, idOf(letter));
    el.append(token);
  }
  return el;
}

const EXPLAIN = {
  only: "Takes only the color shown.",
  lock: "Shut until you complete the color shown.",
  exit: "Pour out only. Nothing can go in.",
};

function start(el, level, { onStatus, onWin }) {
  const { tubes: first, rules } = load(level);
  let tubes = first;
  let history = []; // earlier positions, for undo
  let picked = -1;
  let done = false;
  let hinted = false;
  // The very shortest solution is hard to find on big levels, so allow a little slack.
  const best = solve(rules, tubes).moves.length;
  const three = best + Math.floor(best / 6);

  const rack = document.createElement("div");
  rack.className = rules.some(Boolean) ? "rack signed" : "rack";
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
  const legend = document.createElement("ul");
  legend.className = "legend";
  for (const kind of Object.keys(EXPLAIN)) {
    const rule = rules.find((r) => r?.[kind]);
    if (!rule) continue;
    const item = document.createElement("li");
    item.append(sign(rule, true), EXPLAIN[kind]);
    legend.append(item);
  }
  el.append(rack, ...(legend.children.length ? [legend] : []), clue);

  function draw() {
    buttons.forEach((b, i) => {
      const layers = [...tubes[i]].map((letter) => {
        const layer = document.createElement("span");
        layer.className = "layer";
        paint(layer, idOf(letter));
        return layer;
      });
      b.replaceChildren(...layers);
      const rule = rules[i], locked = isLocked(rules, tubes, i);
      if (rule) b.append(sign(rule, locked));
      b.classList.toggle("locked", locked);
      b.classList.toggle("exit", !!rule?.exit);
      b.classList.toggle("only", !!rule?.only);
      if (rule?.only) b.style.setProperty("--only", TOKENS[idOf(rule.only)].color);
      b.classList.toggle("picked", i === picked);
      b.classList.toggle("complete", isComplete(tubes[i]));
      b.classList.remove("hinted");
      b.setAttribute("aria-pressed", i === picked);
      const names = [...tubes[i]].reverse().map(nameOf);
      const special = rule?.only ? `, takes only ${nameOf(rule.only)}`
        : locked ? `, shut until ${nameOf(rule.lock)} is complete`
        : rule?.exit ? ", pour out only" : "";
      b.setAttribute("aria-label",
        `Tube ${i + 1}${special}, ${names.length ? `top to bottom: ${names.join(", ")}` : "empty"}`);
    });
  }

  function progress() {
    clue.textContent = "";
    hinted = false;
    if (!usefulMoves(rules, tubes).length) onStatus("No useful pours left. Undo or restart.");
    else onStatus(`${pours(history.length)}, 3 stars in ${three}`);
  }

  function tap(i) {
    if (done) return;
    if (picked >= 0 && canPour(rules, tubes, picked, i)) {
      history.push(tubes);
      tubes = pour(tubes, picked, i);
      picked = -1;
      draw();
      if (isSolved(tubes)) return win();
      progress();
      return;
    }
    // Otherwise pick this tube up, or put it back down.
    const problem = isLocked(rules, tubes, i) ? `Complete the ${nameOf(rules[i].lock)} to open this tube.`
      : picked >= 0 && picked !== i && rules[i]?.exit ? "Nothing can be poured into this tube." : "";
    if (problem) hinted = false;
    if (problem || !hinted) clue.textContent = problem;
    picked = i === picked || !canPick(rules, tubes, i) ? -1 : i;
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
      tubes = first;
      history = [];
      picked = -1;
      draw();
      progress();
    },
    // Shows the next pour, or how far back to go if this position can't be won.
    hint() {
      if (done || hinted) return false;
      const found = solve(rules, tubes, { weight: 2 });
      if (!found) return false;
      hinted = true;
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
      while (!solve(rules, history[history.length - back], { weight: 2 })?.moves) back++;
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
  version: 2, // raise this when levels change so much that old stars no longer mean anything
  levels,
  start,
};
