import levels from "./truth-and-lies-levels.js";
import { isRight, nextIdea, only, reason, roleOf, unknown, words } from "./truth-and-lies-rules.js";

const TRIES = 3;
const NAMES = ["Alex", "Bailey", "Casey", "Devon", "Ellis", "Frankie", "Harper", "Jules", "Kit", "Morgan", "Quinn", "Remy", "Sasha", "Toby"];
const LABEL = { T: "Truth", L: "Liar", J: "Joker" };
const SUPPOSE = { T: "is a truth-teller", L: "is a liar", J: "is the joker" };

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Seats everyone in a new order, so an answer can't be copied from the last attempt.
function reseat(level) {
  const seat = shuffle(level.says.map((_, i) => i));
  const says = [];
  level.says.forEach(([kind, ...rest], i) => {
    const people = ["is", "not"].includes(kind) ? 1 : ["exactly", "least", "odd"].includes(kind) ? 0 : 2;
    says[seat[i]] = [kind, ...rest.map((v, k) => (k < people ? seat[v] : v))];
  });
  return { ...level, says };
}

function start(el, original, { onStatus, onWin, onLose }) {
  const level = reseat(original);
  const names = shuffle(NAMES).slice(0, level.says.length).sort();
  const answer = reason(level).roles;
  const choices = level.joker ? ["T", "L", "J"] : ["T", "L"];
  const marks = names.map(() => null);
  const known = unknown(level); // what hints have already established
  let misses = 0, hinted = false, done = false;

  const list = document.createElement("ul");
  list.className = "people";
  const cards = names.map((name, i) => {
    const card = document.createElement("li");
    card.className = "person";
    const title = document.createElement("span");
    title.className = "person-name";
    title.textContent = name;
    const roles = document.createElement("div");
    roles.className = "roles";
    roles.setAttribute("role", "group");
    roles.setAttribute("aria-label", `${name} is`);
    const buttons = choices.map((role) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = LABEL[role];
      b.addEventListener("click", () => {
        if (done) return;
        marks[i] = marks[i] === role ? null : role;
        draw();
      });
      roles.append(b);
      return b;
    });
    const says = document.createElement("p");
    says.className = "person-says";
    says.textContent = `“${words(level.says[i], i, names)}”`;
    card.append(title, roles, says);
    list.append(card);
    return { card, buttons };
  });
  const clue = document.createElement("p");
  clue.className = "clue";
  clue.setAttribute("aria-live", "polite");
  const check = document.createElement("button");
  check.type = "button";
  check.className = "check-answer";
  check.textContent = "Check answer";
  check.addEventListener("click", submit);
  el.append(list, check, clue);

  const tries = (n) => `${n} ${n === 1 ? "try" : "tries"}`;

  function draw() {
    cards.forEach(({ card, buttons }, i) => {
      card.className = "person";
      buttons.forEach((b, k) => {
        b.setAttribute("aria-pressed", marks[i] === choices[k]);
        b.disabled = done;
        b.classList.toggle("ruled-out", !(known[i] & only(choices[k])));
      });
    });
    check.disabled = done || marks.includes(null);
    clue.textContent = level.joker ? "One person is the joker, who might say anything." : "";
    hinted = false;
    if (!done) onStatus(`Who is lying? ${tries(TRIES - misses)} left`);
  }

  function submit() {
    if (done || marks.includes(null)) return;
    if (isRight(level, marks)) {
      done = true;
      draw();
      check.hidden = true;
      clue.textContent = "";
      const used = misses + 1;
      onWin({ stars: 4 - used, message: `Solved in ${tries(used)}`, tip: "3 stars needs a first try." });
      return;
    }
    misses++;
    if (misses < TRIES) {
      draw();
      onStatus(`That doesn't add up. ${tries(TRIES - misses)} left`);
      return;
    }
    done = true;
    const guessed = [...marks];
    answer.forEach((role, i) => { marks[i] = role; });
    draw();
    guessed.forEach((role, i) => cards[i].card.classList.toggle("wrong", role !== answer[i]));
    check.hidden = true;
    clue.textContent = "This was the answer. The names and seats will change next time.";
    onLose("Out of tries");
  }

  draw();
  return {
    restart() {
      if (done) return;
      marks.fill(null);
      draw();
    },
    // Points out a wrong mark, or suggests the next thing to think about.
    hint() {
      if (done || hinted) return false;
      draw();
      const wrong = marks.findIndex((role, i) => role && role !== answer[i]);
      if (wrong >= 0) {
        clue.textContent = `You've marked ${names[wrong]} wrong.`;
        cards[wrong].card.classList.add("hinted");
        hinted = true;
        return true;
      }
      marks.forEach((role, i) => { if (role) known[i] = only(role); });
      const settled = known.findIndex((mask, i) => roleOf(mask) && !marks[i]);
      if (settled >= 0) {
        clue.textContent = `The hints so far show that ${names[settled]} ${SUPPOSE[answer[settled]]}.`;
        cards[settled].card.classList.add("hinted");
        hinted = true;
        return true;
      }
      const idea = nextIdea(level, known);
      if (!idea) {
        clue.textContent = "Everyone is marked correctly. Check your answer.";
        return false;
      }
      known[idea.who] = idea.mask;
      draw(); // crosses off what was ruled out
      const name = names[idea.who], role = roleOf(idea.mask);
      const result = role ? `${name} ${SUPPOSE[role]}` : `${name} ${SUPPOSE[["T", "L", "J"].find((r) => !(idea.mask & only(r)))].replace("is", "isn't")}`;
      clue.textContent = idea.suppose
        ? `Suppose ${name} ${SUPPOSE[idea.suppose]}. Follow it through and you reach a contradiction, so ${result}.`
        : idea.from >= 0
          ? `Look at what ${names[idea.from]} says. With what you know, it means ${result}.`
          : `There is exactly one joker, so ${result}.`;
      cards[idea.who].card.classList.add("hinted");
      hinted = Boolean(role); // if nothing can be marked yet, another hint can follow
      return true;
    },
  };
}

export default {
  id: "truth-and-lies",
  name: "Truth and Lies",
  tagline: "Work out who is lying",
  howTo: "Truth-tellers only say true things. Liars only say false things. Mark what each person is, then check your answer. You have 3 tries.",
  color: "#ffb38a",
  levels,
  start,
};
