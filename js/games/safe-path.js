import levels from "./safe-path-levels.js";
import { begin, deduce, load, open } from "./safe-path-rules.js";

const LIVES = 3;
const FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M8 4l11 4.5-11 4.5z" fill="currentColor"/></svg>';
const MINE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>';

const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

// Turns and flips the board at random, so an answer can't be copied from the last attempt.
function turned(rows) {
  let out = rows.map((r) => [...r]);
  for (let k = Math.floor(Math.random() * 4); k > 0; k--) out = out[0].map((_, x) => out.map((r) => r[x]).reverse());
  if (Math.random() < 0.5) out = out.map((r) => r.reverse());
  return out.map((r) => r.join(""));
}

function start(el, level, { onStatus, onWin, onLose }) {
  const p = load(turned(level.board));
  const seen = begin(p); // 0 unopened, 1 open, 2 a mine that went off
  const flags = seen.map(() => false);
  let marking = false, mistakes = 0, done = false, hinted = false;

  const board = document.createElement("div");
  board.className = "field";
  board.style.setProperty("--n", p.size);
  const plots = seen.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    let timer = 0, held = false;
    // Holding a square down marks it, whichever button is chosen below.
    b.addEventListener("pointerdown", () => {
      held = false;
      clearTimeout(timer);
      timer = setTimeout(() => { held = true; mark(i); }, 450);
    });
    for (const type of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(type, () => clearTimeout(timer));
    b.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      clearTimeout(timer);
      if (!held) { held = true; mark(i); }
    });
    b.addEventListener("click", (e) => {
      const skip = held && e.detail > 0;
      held = false;
      if (skip) return;
      if (marking) mark(i);
      else dig(i);
    });
    board.append(b);
    return b;
  });

  const modes = document.createElement("div");
  modes.className = "modes";
  modes.setAttribute("role", "group");
  modes.setAttribute("aria-label", "What tapping a square does");
  const modeButtons = ["Open", "Mark mine"].map((text, k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.addEventListener("click", () => { marking = k === 1; drawModes(); });
    modes.append(b);
    return b;
  });
  const clue = document.createElement("p");
  clue.className = "clue field-clue";
  clue.setAttribute("aria-live", "polite");
  el.append(board, modes, clue);

  const legend = [
    p.blank.some(Boolean) ? "A ? is safe, but hides its number." : "",
    p.shape.some(Boolean) ? "A bar under a number: its mines are side by side. Two dots: they're split up." : "",
  ].filter(Boolean).join(" ");

  function drawModes() {
    modeButtons.forEach((b, k) => b.setAttribute("aria-pressed", marking === (k === 1)));
  }

  function draw() {
    plots.forEach((b, i) => {
      const where = `Row ${Math.floor(i / p.size) + 1}, column ${(i % p.size) + 1}: `;
      let look = "plot", inside = "", label = "unopened";
      if (seen[i] === 2) { look += " boom"; inside = MINE; label = "a mine that went off"; }
      else if (seen[i] === 1) {
        look += " open";
        const n = p.count[i];
        if (p.blank[i]) { look += " blank"; inside = "?"; label = "safe, number hidden"; }
        else {
          const found = p.near[i].filter((c) => flags[c] || seen[c] === 2).length;
          if (found === n) look += " met";
          inside = n ? `<span>${n}</span>` : "";
          label = many(n, "mine") + " around it";
          if (p.shape[i]) {
            inside += `<i class="${p.shape[i]}"></i>`;
            label += p.shape[i] === "together" ? ", side by side" : ", split up";
          }
        }
      } else if (flags[i]) { look += " flag"; inside = FLAG; label = "marked as a mine"; }
      b.className = look;
      b.innerHTML = inside;
      b.setAttribute("aria-label", where + label);
    });
    clue.textContent = legend;
    hinted = false;
    const safe = seen.filter((s, i) => !s && !p.mine[i]).length;
    const mines = p.mines - seen.filter((s, i) => s === 2 || flags[i]).length;
    onStatus(`${many(safe, "safe square")} left, ${many(mines, "mine")}, ${many(LIVES - mistakes, "life", "lives")}`);
    if (!safe && !done) win();
  }

  function win() {
    done = true;
    p.mine.forEach((m, i) => { flags[i] = m && !seen[i]; });
    draw();
    finish("");
    onWin({
      stars: LIVES - mistakes,
      message: mistakes ? `Cleared with ${many(mistakes, "mistake")}` : "Cleared",
      tip: "3 stars needs none.",
    });
  }

  function finish(text) {
    modes.hidden = true;
    clue.textContent = text;
  }

  function mark(i) {
    if (done || seen[i]) return;
    flags[i] = !flags[i];
    draw();
  }

  function dig(i) {
    if (done || seen[i] || flags[i]) return; // a marked square is protected
    if (!p.mine[i]) {
      open(p, seen, i);
      seen.forEach((s, c) => { if (s) flags[c] = false; });
      return draw();
    }
    seen[i] = 2;
    mistakes++;
    if (mistakes < LIVES) {
      draw();
      onStatus(`That was a mine. ${many(LIVES - mistakes, "life", "lives")} left`);
      return;
    }
    done = true;
    p.mine.forEach((m, c) => { flags[c] = m && !seen[c]; });
    draw();
    finish("These are all the mines. The board will be turned around next time.");
    onLose("Out of lives");
  }

  drawModes();
  draw();
  return {
    // Points out a wrong mark, or shows which clues prove something and what they prove.
    hint() {
      if (done || hinted) return false;
      draw();
      hinted = true;
      const wrong = flags.findIndex((f, i) => f && !p.mine[i]);
      if (wrong >= 0) {
        plots[wrong].classList.add("hinted");
        clue.textContent = "The outlined square isn't a mine.";
        return true;
      }
      const known = seen.map((s, i) => (flags[i] ? 2 : s));
      const found = deduce(p, known, 5);
      const safe = found.safe.length > 0;
      const targets = safe ? found.safe : found.mines;
      targets.forEach((c) => plots[c].classList.add("hinted"));
      found.clues.forEach((c) => plots[c].classList.add("because"));
      const left = p.mines - known.filter((s) => s === 2).length;
      const reasons = [
        found.clues.length ? `the dashed ${found.clues.length === 1 ? "number" : "numbers"}` : "",
        found.total ? (left ? `knowing ${many(left, "mine is", "mines are")} left` : "knowing every mine is marked") : "",
      ].filter(Boolean);
      const what = targets.length === 1 ? `the outlined square is ${safe ? "safe" : "a mine"}`
        : `the outlined squares are ${safe ? "safe" : "mines"}`;
      const why = `Using ${reasons.join(" and ")}, you can prove ${what}.`;
      clue.textContent = why;
      return true;
    },
  };
}

export default {
  id: "safe-path",
  name: "Safe Path",
  tagline: "Clear the field, dodge the mines",
  howTo: "Open every safe square. A number counts the mines touching it, corners included. Mark mines so you don't open them. You never have to guess.",
  color: "#8ee6b0",
  levels,
  start,
};
