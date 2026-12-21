// The rules of Truth and Lies, kept apart from the screen so the level maker can use them too.
// Everyone is a truth-teller (T), whose statements are all true, or a liar (L), whose statements
// are all false. If a level has joker: true, exactly one person is the joker (J), who can say either.
// says[i] is what person i says, or null if they say nothing. People are numbered from 0. The kinds of statement are:
//   ["is", a, "L"]         a is a liar
//   ["not", a, "J"]        a is not the joker
//   ["both", a, b, "L"]    a and b are both liars
//   ["either", a, b, "L"]  at least one of a and b is a liar
//   ["same", a, b]         a and b are the same kind
//   ["differ", a, b]       a and b are different kinds
//   ["would", a, b, "L"]   a would say that b is a liar
//   ["exactly", 2, "L"]    exactly 2 people here are liars (also "least")
//   ["odd", "L"]           an odd number of people here are liars
const BIT = { T: 1, L: 2, J: 4 };
const WORD = { T: "truth-teller", L: "liar", J: "joker" };

function isTrue([kind, a, b, c], roles) {
  const count = (role) => roles.filter((r) => r === role).length;
  switch (kind) {
    case "is": return roles[a] === b;
    case "not": return roles[a] !== b;
    case "both": return roles[a] === c && roles[b] === c;
    case "either": return roles[a] === c || roles[b] === c;
    case "same": return roles[a] === roles[b];
    case "differ": return roles[a] !== roles[b];
    case "would": return (roles[a] === "T") === (roles[b] === c);
    case "exactly": return count(b) === a;
    case "least": return count(b) >= a;
    case "odd": return count(a) % 2 === 1;
  }
}

// Whether person i could say this, given everyone's roles.
export const fits = (level, i, roles) =>
  !level.says[i] || roles[i] === "J" || isTrue(level.says[i], roles) === (roles[i] === "T");

const mentions = (says, everyone) => {
  if (!says) return [];
  const [kind, a, b] = says;
  return ["is", "not"].includes(kind) ? [a] : ["exactly", "least", "odd"].includes(kind) ? everyone : [a, b];
};

export const isRight = (level, roles) =>
  level.says.every((_, i) => fits(level, i, roles)) &&
  roles.filter((r) => r === "J").length === (level.joker ? 1 : 0);

export function solutions(level) {
  const found = [], roles = [];
  (function next() {
    if (roles.length === level.says.length) {
      if (isRight(level, roles)) found.push([...roles]);
      return;
    }
    for (const role of level.joker ? ["T", "L", "J"] : ["T", "L"]) {
      roles.push(role);
      next();
      roles.pop();
    }
  })();
  return found;
}

// What each person could still be, as a sum of BIT values.
export const unknown = (level) => level.says.map(() => (level.joker ? 7 : 3));
export const only = (role) => BIT[role];
export const roleOf = (mask) => Object.keys(BIT).find((r) => BIT[r] === mask);

// Every rule that ties people together: one for each statement, plus "there is one joker".
function links(level) {
  const everyone = level.says.map((_, i) => i);
  const out = level.says.map((s, i) => ({
    from: i, who: [...new Set([i, ...mentions(s, everyone)])], ok: (roles) => fits(level, i, roles),
  }));
  if (level.joker) out.push({ from: -1, who: everyone, ok: (roles) => roles.filter((r) => r === "J").length === 1 });
  return out;
}

// Follows the consequences of what's known, one statement at a time. Returns the steps taken:
// { from: whose statement, who, mask: what they can still be }. A mask of 0 is a contradiction.
export function follow(level, known) {
  const now = [...known], steps = [], all = links(level);
  const roles = [];
  for (let moved = true; moved;) {
    moved = false;
    for (const { from, who, ok } of all) {
      const seen = who.map(() => 0);
      (function next(k) {
        if (k === who.length) {
          if (ok(roles)) who.forEach((p, j) => { seen[j] |= BIT[roles[p]]; });
          return;
        }
        for (const role of ["T", "L", "J"]) {
          if (!(now[who[k]] & BIT[role])) continue;
          roles[who[k]] = role;
          next(k + 1);
        }
      })(0);
      for (let j = 0; j < who.length; j++) {
        if (seen[j] === now[who[j]]) continue;
        now[who[j]] = seen[j];
        steps.push({ from, who: who[j], mask: seen[j] });
        if (!seen[j]) return { now, steps, clash: true };
        moved = true;
      }
    }
  }
  return { now, steps, clash: false };
}

// The next thing a person could work out: straight from what's known, or by supposing something
// and reaching a contradiction. Picks the shortest line of thought. Returns null if there is none.
export function nextIdea(level, known) {
  const straight = follow(level, known);
  if (straight.steps.length) return { ...straight.steps[0], length: 1 };
  let best = null;
  known.forEach((mask, who) => {
    for (const role of ["T", "L", "J"]) {
      if (!(mask & BIT[role]) || mask === BIT[role]) continue;
      const { steps, clash } = follow(level, known.map((m, i) => (i === who ? BIT[role] : m)));
      if (clash && (!best || steps.length < best.length)) best = { suppose: role, who, mask: mask & ~BIT[role], length: steps.length };
    }
  });
  return best;
}

// Solves a level by reasoning only. work adds up the length of every line of thought.
export function reason(level) {
  const known = unknown(level);
  let work = 0, longest = 0, supposed = 0;
  while (known.some((m) => !roleOf(m))) {
    const idea = nextIdea(level, known);
    if (!idea) return null;
    known[idea.who] = idea.mask;
    work += idea.length;
    longest = Math.max(longest, idea.length);
    if (idea.suppose) supposed++;
  }
  return { roles: known.map(roleOf), work, longest, supposed };
}

// Puts a statement into words. i is the speaker, names is everyone's name.
export function words([kind, a, b, c], i, names) {
  const is = (p, role) => `${p === i ? "I am" : `${names[p]} is`} ${role === "J" ? "the" : "a"} ${WORD[role]}`;
  const pair = (x, y) => (x === i ? `${names[y]} and I` : y === i ? `${names[x]} and I` : `${names[x]} and ${names[y]}`);
  const some = (n, role) => (n === 1 ? `1 of us is a ${WORD[role]}` : `${n} of us are ${WORD[role]}s`);
  switch (kind) {
    case "is": return `${is(a, b)}.`;
    case "not": return `${is(a, b).replace(/ (is|am) /, " $1 not ")}.`;
    case "both": return `${pair(a, b)} are both ${WORD[c]}s.`;
    case "either": return `At least one of ${a === i ? `${names[b]} and me` : b === i ? `${names[a]} and me` : `${names[a]} and ${names[b]}`} is a ${WORD[c]}.`;
    case "same": return `${pair(a, b)} are the same kind.`;
    case "differ": return `${pair(a, b)} are different kinds.`;
    case "would": return `${names[a]} would say that ${is(b, c)}.`;
    case "exactly": return `Exactly ${some(a, b)}.`;
    case "least": return `At least ${some(a, b)}.`;
    case "odd": return `An odd number of us are ${WORD[a]}s.`;
  }
}
