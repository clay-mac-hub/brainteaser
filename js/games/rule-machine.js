import levels from "./rule-machine-levels.js";
import { RULES, choices } from "./rule-machine-rules.js";

const TRIES = 3, PREDICTIONS = 3;
const NOTE = {
  one: "",
  two: "This machine takes two numbers. Their order might matter.",
  memory: "This machine remembers. What comes out can depend on what went in before.",
};
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function make(tag, className, parent, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  parent?.append(el);
  return el;
}

function start(el, level, { onStatus, onWin, onLose }) {
  const rule = RULES[level.rule];
  const p = pick(rule.params);
  const slots = rule.takes === "two" ? 2 : 1;
  const hints = rule.hints(p);
  let history = []; // { x, y } in the order they happened
  let last = 0, turn = 1; // what a machine with a memory knows
  let tests = 0, misses = 0, shown = 0;
  let entry = Array(slots).fill(""), active = 0;
  let queue = []; // numbers still to predict
  let phase = "testing"; // testing, predicting, done

  const machine = make("div", "machine", el);
  const ins = Array.from({ length: slots }, (_, k) => {
    const b = make("button", "port", machine);
    b.type = "button";
    b.addEventListener("click", () => { if (phase === "testing") { active = k; draw(); } });
    return b;
  });
  make("span", "gears", machine).innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const out = make("span", "port out", machine);
  const memory = rule.takes === "memory" ? make("p", "memory-note", el) : null;
  const log = make("ul", "log", el);
  log.setAttribute("aria-label", "Tests so far");

  const pad = make("div", "keypad", el);
  const addKey = (label, action, name) => {
    const key = make("button", "", pad, label);
    key.type = "button";
    if (name) key.setAttribute("aria-label", name);
    key.addEventListener("mousedown", (e) => e.preventDefault()); // keeps Enter free for running
    key.addEventListener("click", action);
    return key;
  };
  for (const digit of "123456789") addKey(digit, () => type(digit));
  addKey("⌫", erase, "Delete last digit");
  addKey("0", () => type("0"));
  const enter = addKey("Run", go);
  enter.className = "check";

  const know = make("button", "check-answer know", el, "I know the rule");
  know.type = "button";
  know.addEventListener("click", predict);
  const clue = make("p", "clue", el, NOTE[rule.takes]);
  clue.setAttribute("aria-live", "polite");

  const run = (x) => rule.run(x, p, last, turn);
  const show = (x) => [x].flat().join(", ");
  const nice = (n) => String(n).replace("-", "−");

  function draw() {
    const predicting = phase === "predicting";
    ins.forEach((b, k) => {
      const text = predicting ? String([queue[0]].flat()[k]) : entry[k];
      b.textContent = text || "?";
      b.className = `port${!predicting && k === active ? " active" : ""}${text ? "" : " empty"}`;
      b.disabled = phase !== "testing" || slots === 1;
      b.setAttribute("aria-label", `${slots === 2 ? ["First", "Second"][k] : "Number"} in: ${text || "empty"}`);
    });
    if (predicting) {
      out.textContent = entry[0] || "?";
      out.className = "port out active";
    }
    out.setAttribute("aria-label", `Number out: ${out.textContent}`);
    if (memory) memory.textContent = turn === 1 ? "Nothing has gone in yet" : `Previous number in: ${last}`;
    enter.textContent = predicting ? "Check" : slots === 2 && entry[active] && !entry[1 - active] ? "Next" : "Run";
    enter.disabled = !entry[active];
    know.disabled = history.length === 0;
    know.hidden = phase !== "testing";
    pad.hidden = phase === "done";
    // In order of size, so patterns are easier to see. A machine with a memory keeps its real order.
    const items = rule.takes === "memory" ? history : [...history].sort((a, b) => [a.x].flat()[0] - [b.x].flat()[0] || [a.x].flat().at(-1) - [b.x].flat().at(-1));
    log.replaceChildren(...items.map((h) => {
      const li = make("li", h === history.at(-1) ? "latest" : "");
      li.innerHTML = `${show(h.x)} <span>→</span> <b>${nice(h.y)}</b>`;
      return li;
    }));
  }

  function status() {
    onStatus(phase === "predicting"
      ? `Prediction ${PREDICTIONS - queue.length + 1} of ${PREDICTIONS}: what comes out?`
      : `${many(tests, "test")} used, 3 stars in ${level.three}`);
  }

  function type(digit) {
    if (phase === "done") return;
    const k = phase === "predicting" ? 0 : active;
    if (entry[k].length >= (phase === "predicting" ? 4 : 2)) return;
    entry[k] = entry[k] === "0" ? digit : entry[k] + digit;
    if (phase === "testing") blankOut();
    draw();
  }

  function erase() {
    if (phase === "done") return;
    const k = phase === "predicting" ? 0 : active;
    entry[k] = entry[k].slice(0, -1);
    draw();
  }

  function blankOut() {
    out.textContent = "";
    out.className = "port out";
  }

  // Lets the machine work on x, and writes down what happened.
  function feed(x) {
    const y = run(x);
    history = history.filter((h) => rule.takes === "memory" || show(h.x) !== show(x));
    history.push({ x, y });
    last = [x].flat()[0];
    turn++;
    return y;
  }

  function go() {
    if (phase === "done" || !entry[active]) return;
    if (phase === "predicting") return check();
    if (slots === 2 && !entry[1 - active]) { active = 1 - active; return draw(); }
    const x = slots === 2 ? entry.map(Number) : Number(entry[0]);
    const again = rule.takes !== "memory" && history.find((h) => show(h.x) === show(x));
    if (!again) tests++;
    const y = feed(x);
    entry = entry.map(() => "");
    active = 0;
    draw();
    ins.forEach((b, k) => { b.textContent = [x].flat()[k]; b.classList.remove("empty"); });
    out.textContent = nice(y);
    out.className = "port out fresh";
    out.setAttribute("aria-label", `Number out: ${y}`);
    status();
    if (again) onStatus("You already tried that one, so it's free");
  }

  // Three numbers the player hasn't tried, covering as many parts of the rule as possible.
  function questions() {
    const tried = new Set(history.map((h) => show(h.x)));
    const all = choices(rule);
    const fresh = rule.takes === "memory" ? all : all.filter((x) => !tried.has(show(x)));
    const pool = fresh.length >= PREDICTIONS ? fresh : all;
    const edges = (rule.edge?.(p) ?? []).filter((x) => !tried.has(show(x)));
    let best = null, most = -1;
    for (let k = 0; k < 80; k++) {
      const set = [];
      while (set.length < PREDICTIONS) { const x = pick(pool); if (!set.includes(x)) set.push(x); }
      if (edges.length && k % 2) set[Math.floor(Math.random() * PREDICTIONS)] = pick(edges);
      if (new Set(set).size < PREDICTIONS) continue;
      let before = last, at = turn;
      const kinds = new Set(), answers = new Set();
      for (const x of set) {
        kinds.add(rule.kind?.(x, p, before, at));
        answers.add(rule.run(x, p, before, at));
        before = [x].flat()[0];
        at++;
      }
      const score = kinds.size * 10 + answers.size + (set.some((x) => edges.includes(x)) ? 5 : 0);
      if (score > most) { most = score; best = set; }
    }
    return best;
  }

  function predict() {
    if (phase !== "testing" || !history.length) return;
    phase = "predicting";
    queue = questions();
    entry = Array(slots).fill("");
    active = 0;
    draw();
    status();
  }

  function check() {
    const guess = Number(entry[0]), x = queue[0], y = feed(x);
    entry = Array(slots).fill("");
    if (guess === y) {
      queue.shift();
      if (queue.length) { draw(); return status(); }
      phase = "done";
      queue = [x];
      finish(x, y, rule.says(p));
      const stars = !misses && tests <= level.three ? 3 : misses < 2 && tests <= level.three * 2 ? 2 : 1;
      onWin({ stars, message: `Cracked with ${many(tests, "test")}${misses ? ` and ${many(misses, "wrong prediction")}` : ""}`, tip: `3 stars needs ${level.three} or fewer, with no mistakes.` });
      return;
    }
    misses++;
    if (misses >= TRIES) {
      phase = "done";
      finish(x, y, `The rule was: ${rule.says(p)} Next time its numbers may change.`);
      onLose("Out of tries");
      return;
    }
    phase = "testing";
    queue = [];
    draw();
    ins.forEach((b, k) => { b.textContent = [x].flat()[k]; b.classList.remove("empty"); });
    out.textContent = nice(y);
    out.className = "port out missed";
    onStatus(`It gives ${nice(y)}, not ${guess}. ${many(TRIES - misses, "try", "tries")} left. Test some more.`);
  }

  function finish(x, y, text) {
    draw();
    ins.forEach((b, k) => { b.textContent = [x].flat()[k]; b.className = "port"; });
    out.textContent = nice(y);
    out.className = "port out fresh";
    know.hidden = true;
    clue.textContent = text;
  }

  function onKey(e) {
    if (!el.isConnected || phase === "done") return document.removeEventListener("keydown", onKey);
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^\d$/.test(e.key)) type(e.key);
    else if (e.key === "Backspace") erase();
    else if (e.key === "Enter" && e.target === document.body) go();
  }
  document.addEventListener("keydown", onKey);

  blankOut();
  draw();
  status();
  return {
    // The first hint suggests an experiment, the second gives away part of the rule.
    hint() {
      if (phase === "done" || shown >= hints.length) return false;
      clue.textContent = hints[shown++];
      return true;
    },
  };
}

export default {
  id: "rule-machine",
  name: "Rule Machine",
  tagline: "Test it, then crack its secret rule",
  howTo: "Put numbers in and see what comes out. When you've worked out the rule, prove it by predicting the next 3 answers. You have 3 tries.",
  color: "#62d4dc",
  levels,
  start,
};
