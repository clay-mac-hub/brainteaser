import levels from "./scrambled-keypad-levels.js";
import { PATTERNS } from "./scrambled-keypad-rules.js";

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function make(tag, className, parent, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  parent?.append(el);
  return el;
}

function start(el, level, { onStatus, onWin }) {
  const pattern = PATTERNS[level.pattern];
  const p = pick(pattern.params);
  const hints = pattern.hints(p);
  const code = Array.from({ length: level.digits }, () => Math.floor(Math.random() * 10));
  const display = [];
  const history = [];
  let press = 1, shown = 0, done = false;

  make("p", "scramble-label", el, "Type this code");
  const target = make("div", "scramble-code", el);
  target.setAttribute("aria-label", `Code: ${code.join(" ")}`);
  for (const d of code) make("span", "", target, d).setAttribute("aria-hidden", "true");
  const screen = make("div", "scramble-screen", el);
  screen.setAttribute("aria-live", "polite");
  const log = make("ul", "log scramble-log", el);
  log.setAttribute("aria-label", "Keys pressed so far");

  const pad = make("div", "keypad", el);
  const addKey = (label, action, name) => {
    const key = make("button", "", pad, label);
    key.type = "button";
    if (name) key.setAttribute("aria-label", name);
    key.addEventListener("mousedown", (e) => e.preventDefault());
    key.addEventListener("click", action);
    return key;
  };
  for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9]) addKey(String(k), () => tap(k));
  addKey("⌫", erase, "Delete last digit");
  addKey("0", () => tap(0));
  make("span", "", pad);
  const clue = make("p", "clue", el);
  clue.setAttribute("aria-live", "polite");

  const matching = () => { let n = 0; while (n < display.length && display[n] === code[n]) n++; return n; };

  function draw() {
    const good = matching();
    screen.replaceChildren(...code.map((_, i) => {
      const s = make("span", i < display.length ? (i < good ? "ok" : "bad") : i === display.length ? "next" : "");
      s.textContent = display[i] ?? "";
      return s;
    }), ...display.slice(code.length).map((d) => make("span", "bad", null, d)));
    screen.setAttribute("aria-label", `Display: ${display.join(" ") || "empty"}`);
    log.replaceChildren(...history.map((h, i) => {
      const li = make("li", i === history.length - 1 ? "latest" : "");
      li.innerHTML = `${h.key} <span>types</span> <b>${h.y}</b>`;
      return li;
    }));
    if (!done) onStatus(`${press - 1} ${press === 2 ? "press" : "presses"} so far. 3 stars needs ${level.three} or fewer extra.`);
  }

  function tap(key) {
    if (done || display.length >= code.length + 3) return;
    const y = pattern.type(key, p, { press, last: display.at(-1) ?? 0, place: display.length + 1 });
    press++;
    display.push(y);
    history.push({ key, y });
    draw();
    if (display.length === code.length && matching() === code.length) win();
  }

  function erase() {
    if (done || !display.length) return;
    display.pop();
    draw();
  }

  function win() {
    done = true;
    pad.hidden = true;
    const wasted = press - 1 - code.length;
    clue.textContent = pattern.says(p);
    onWin({
      stars: wasted <= level.three ? 3 : wasted <= level.three * 2 ? 2 : 1,
      message: `Typed with ${wasted} extra ${wasted === 1 ? "press" : "presses"}`,
      tip: `3 stars needs ${level.three} or fewer.`,
    });
  }

  function onKey(e) {
    if (!el.isConnected || done) return document.removeEventListener("keydown", onKey);
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^\d$/.test(e.key)) tap(Number(e.key));
    else if (e.key === "Backspace") erase();
  }
  document.addEventListener("keydown", onKey);

  draw();
  return {
    // The first hint suggests an experiment, the second gives away part of the pattern.
    hint() {
      if (done || shown >= hints.length) return false;
      clue.textContent = hints[shown++];
      return true;
    },
  };
}

export default {
  id: "scrambled-keypad",
  name: "Scrambled Keypad",
  howTo: "Every key types the wrong number, but there's a hidden pattern. Press keys to work it out, then type the code. Mistakes can be deleted, but every press counts.",
  color: "#8fd0ff",
  levels,
  start,
};
