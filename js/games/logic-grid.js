import levels from "./logic-grid-levels.js";
import { YES, NO, BLANK, blankBoard, deduce, load, mark, nextStep } from "./logic-grid-rules.js";

function make(tag, className, parent, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  parent?.append(el);
  return el;
}

function start(el, level, { onStatus, onWin }) {
  const p = load(level);
  const answer = deduce(p).board;
  const cats = p.titles.length;
  const key = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
  let marks = new Map(); // what the player entered: key -> YES or NO
  let history = [];
  const wrongAnswers = new Set();
  let done = false;

  // One tab for each pair of categories, names first.
  const pairs = [];
  for (let r = 0; r < cats; r++) for (let c = r + 1; c < cats; c++) pairs.push([r, c]);
  let shown = 0;

  const list = make("ol", "clues", el);
  const clueButtons = p.texts.map((text) => {
    const b = make("button", "", make("li", "", list), text);
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      const used = b.classList.toggle("used");
      b.setAttribute("aria-pressed", used);
    });
    return b;
  });

  const tabs = make("div", "tabs", el);
  tabs.hidden = pairs.length === 1;
  const tabButtons = pairs.map(([r, c], i) => {
    const b = make("button", "", tabs, `${p.titles[r]} + ${p.titles[c]}`);
    b.type = "button";
    b.addEventListener("click", () => { shown = i; draw(); });
    return b;
  });

  const holder = make("div", "", el);
  const clue = make("p", "clue", el);
  clue.setAttribute("aria-live", "polite");
  const submit = make("button", "check-answer", el, "Check answer");
  submit.type = "button";
  submit.addEventListener("click", check);

  let cells = new Map();

  // The player's marks plus the crosses that every tick implies in its own row and column.
  function board() {
    const known = blankBoard(p);
    for (const [k, value] of marks) if (value === NO) mark(p, known, ...k.split("-").map(Number), NO);
    for (const [k, value] of marks) if (value === YES) mark(p, known, ...k.split("-").map(Number), YES);
    return known;
  }

  // Ticks linking names to everything else. All of them together make a full answer.
  const matches = () => [...marks].filter(([k, value]) => value === YES && Number(k.split("-")[0]) < p.size);
  const needed = p.size * (cats - 1);

  function draw() {
    const known = board();
    const [rowCat, colCat] = pairs[shown];
    tabButtons.forEach((b, i) => {
      b.classList.toggle("open", i === shown);
      b.setAttribute("aria-pressed", i === shown);
    });
    cells = new Map();
    const table = make("table", "logic");
    table.classList.toggle("wide", p.size === 3);
    const head = make("tr", "", make("thead", "", table));
    make("td", "", head);
    for (let c = 0; c < p.size; c++) {
      const th = make("th", "", head);
      th.scope = "col";
      make("span", "", th, p.labels[colCat * p.size + c]);
    }
    const body = make("tbody", "", table);
    for (let r = 0; r < p.size; r++) {
      const a = rowCat * p.size + r;
      const tr = make("tr", "", body);
      make("th", "", tr, p.labels[a]).scope = "row";
      for (let c = 0; c < p.size; c++) {
        const b = colCat * p.size + c;
        const value = known[a][b];
        const button = make("button", "", make("td", "", tr), value === YES ? "✓" : value === NO ? "✕" : "");
        button.type = "button";
        if (value === YES) button.className = "yes";
        if (value === NO) button.className = marks.has(key(a, b)) ? "no" : "no implied";
        button.setAttribute("aria-label",
          `${p.labels[a]} and ${p.labels[b]}: ${value === YES ? "yes" : value === NO ? "no" : "blank"}`);
        button.addEventListener("click", () => tap(a, b, value));
        cells.set(key(a, b), button);
      }
    }
    holder.replaceChildren(table);
    submit.disabled = matches().length < needed;
  }

  function progress() {
    onStatus(`${matches().length} of ${needed} matches filled in`);
  }

  // Blank, then cross, then tick, then blank again.
  function tap(a, b, value) {
    if (done) return;
    const k = key(a, b);
    if (value === NO && !marks.has(k)) return; // this cross comes from a tick, so change the tick instead
    history.push(new Map(marks));
    if (value === BLANK) marks.set(k, NO);
    else if (value === NO) marks.set(k, YES);
    else marks.delete(k);
    changed();
    cells.get(k).focus({ preventScroll: true });
  }

  function changed() {
    clue.textContent = "";
    clueButtons.forEach((b) => b.classList.remove("hinted"));
    draw();
    progress();
  }

  function check() {
    if (done || submit.disabled) return;
    const given = matches().map(([k]) => k).sort();
    const right = given.every((k) => {
      const [a, b] = k.split("-").map(Number);
      return answer[a][b] === YES;
    });
    if (!right) {
      wrongAnswers.add(given.join()); // checking the same answer twice costs nothing extra
      onStatus("Not quite. At least one match breaks a clue.");
      return;
    }
    done = true;
    submit.hidden = true;
    clue.textContent = "";
    const tries = wrongAnswers.size + 1;
    onWin({
      stars: Math.max(1, 4 - tries),
      message: `Solved in ${tries} ${tries === 1 ? "try" : "tries"}`,
      tip: "3 stars needs a first try.",
    });
  }

  function show(a, b) {
    shown = pairs.findIndex(([r, c]) => key(r, c) === key(p.catOf(a), p.catOf(b)));
    draw();
    cells.get(key(a, b)).classList.add("hinted");
  }

  draw();
  progress();
  return {
    undo() {
      if (done || !history.length) return;
      marks = history.pop();
      changed();
    },
    restart() {
      if (done) return;
      marks = new Map();
      history = [];
      clueButtons.forEach((b) => { b.classList.remove("used"); b.setAttribute("aria-pressed", "false"); });
      changed();
    },
    // Points at a mistake if there is one, otherwise at the next thing that can be worked out.
    hint() {
      if (done || clue.textContent) return false;
      for (const [k, value] of marks) {
        const [a, b] = k.split("-").map(Number);
        if (answer[a][b] !== value) {
          show(a, b);
          clue.textContent = `Look again at ${p.labels[a]} and ${p.labels[b]}. That mark can't be right.`;
          return true;
        }
      }
      const known = board();
      const step = nextStep(p, known);
      if (!step) return false;
      const { a, b, why } = step;
      show(a, b);
      const pair = `${p.labels[a]} and ${p.labels[b]}`;
      if (why === "last") {
        clue.textContent = `There's only one option left for ${p.labels[a]} here.`;
      } else if (why === "clue") {
        const button = clueButtons[step.clue];
        button.classList.add("hinted");
        list.scrollTop += button.getBoundingClientRect().top - list.getBoundingClientRect().top - 20;
        clue.textContent = `Clue ${step.clue + 1} tells you about ${pair}.`;
      } else if (why === "match") {
        clue.textContent = `You know ${p.labels[a]} goes with ${p.labels[step.via]}. What does that tell you about ${pair}?`;
      } else {
        clue.textContent = `Could ${pair} go together? Compare what each can match in ${p.titles[step.cat]}.`;
      }
      return true;
    },
  };
}

export default {
  id: "logic-grid",
  name: "Logic Grid",
  tagline: "Work out who has what",
  howTo: "Use the clues to work out who goes with what. Tap a square once for no (✕) and twice for yes (✓). Everyone has a different match in each category. Tap a clue to dim it when you're finished with it.",
  color: "#d3b5ff",
  levels,
  start,
};
