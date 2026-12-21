// Clue types for Safe Cracker. A clue is a small list, such as ["sum", 0, 2, 11]:
// the 1st and 3rd numbers add up to 11. A combination is a list of digits.
const NTH = ["1st", "2nd", "3rd", "4th"];
const COUNT = ["No", "One", "Two", "Three", "Four"];
const odd = (n) => n % 2 === 1;
// Where each key sits on the keypad: [column, row]
const spot = (d) => (d === 0 ? [1, 3] : [(d - 1) % 3, Math.floor((d - 1) / 3)]);
const pair = (i, j) => `The ${NTH[i]} and ${NTH[j]} numbers`;

export function score(guess, code) {
  const placed = guess.filter((d, i) => code[i] === d).length;
  return [placed, guess.filter((d) => code.includes(d)).length - placed];
}

function guessText(placed, moved) {
  const all = placed + moved;
  if (!all) return "Nothing here is right.";
  const start = `${COUNT[all]} ${all === 1 ? "number is" : "numbers are"} right`;
  if (!moved) return `${start}, and in the right ${all === 1 ? "place" : "places"}.`;
  if (!placed) return `${start}, but in the wrong ${all === 1 ? "place" : "places"}.`;
  return `${start}, but only ${COUNT[placed].toLowerCase()} ${placed === 1 ? "is in the right place" : "are in the right places"}.`;
}
const inner = (clue) => { const t = text(clue); return t[0].toLowerCase() + t.slice(1, -1); };

// holds: is the clue true for this combination? text: the clue in words.
const CLUES = {
  guess: {
    holds: (c, digits, placed, moved) => { const s = score([...digits].map(Number), c); return s[0] === placed && s[1] === moved; },
    text: (digits, placed, moved) => guessText(placed, moved),
  },
  total: { holds: (c, n) => c.reduce((a, b) => a + b) === n, text: (n) => `All the numbers add up to ${n}.` },
  sum: { holds: (c, i, j, n) => c[i] + c[j] === n, text: (i, j, n) => `${pair(i, j)} add up to ${n}.` },
  product: { holds: (c, i, j, n) => c[i] * c[j] === n, text: (i, j, n) => `${pair(i, j)} multiply to make ${n}.` },
  gap: { holds: (c, i, j, n) => Math.abs(c[i] - c[j]) === n, text: (i, j, n) => `The difference between the ${NTH[i]} and ${NTH[j]} numbers is ${n}.` },
  more: { holds: (c, i, j, n) => c[i] - c[j] === n, text: (i, j, n) => `The ${NTH[i]} number is ${n} more than the ${NTH[j]}.` },
  times: { holds: (c, i, j, n) => c[i] === c[j] * n, text: (i, j, n) => `The ${NTH[i]} number is ${n} times the ${NTH[j]}.` },
  bigger: { holds: (c, i, j) => c[i] > c[j], text: (i, j) => `The ${NTH[i]} number is bigger than the ${NTH[j]}.` },
  top: { holds: (c, i) => c.every((d, k) => k === i || d < c[i]), text: (i) => `The ${NTH[i]} number is the biggest.` },
  odds: {
    holds: (c, n) => c.filter(odd).length === n,
    text: (n) => (n === 0 ? "Every number is even." : `Exactly ${COUNT[n].toLowerCase()} of the numbers ${n === 1 ? "is" : "are"} odd.`),
  },
  is: { holds: (c, i, d) => c[i] === d, text: (i, d) => `The ${NTH[i]} number is ${d}.` },
  odd: { holds: (c, i) => odd(c[i]), text: (i) => `The ${NTH[i]} number is odd.` },
  even: { holds: (c, i) => !odd(c[i]), text: (i) => `The ${NTH[i]} number is even.` },
  over: { holds: (c, i, n) => c[i] > n, text: (i, n) => `The ${NTH[i]} number is bigger than ${n}.` },
  // Clues about where the keys are
  touch: {
    holds: (c, i, j) => { const [a, b] = [spot(c[i]), spot(c[j])]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; },
    text: (i, j) => `On the keypad, the ${NTH[j]} number is right beside, above or below the ${NTH[i]}.`,
  },
  column: { holds: (c, i, j) => spot(c[i])[0] === spot(c[j])[0], text: (i, j) => `${pair(i, j)} are in the same keypad column.` },
  row: { holds: (c, i, j) => spot(c[i])[1] === spot(c[j])[1], text: (i, j) => `${pair(i, j)} are in the same keypad row.` },
  below: {
    holds: (c, i, j) => spot(c[i])[0] === spot(c[j])[0] && spot(c[i])[1] === spot(c[j])[1] + 1,
    text: (i, j) => `On the keypad, the ${NTH[i]} number is directly below the ${NTH[j]}.`,
  },
  corners: {
    holds: (c, n) => c.filter((d) => [1, 3, 7, 9].includes(d)).length === n,
    text: (n) => `Exactly ${COUNT[n].toLowerCase()} of the numbers ${n === 1 ? "is" : "are"} 1, 3, 7 or 9.`,
  },
  // Clues for combinations that can repeat
  same: { holds: (c, i, j) => c[i] === c[j], text: (i, j) => `${pair(i, j)} are the same.` },
  kinds: { holds: (c, n) => new Set(c).size === n, text: (n) => `Exactly ${COUNT[n].toLowerCase()} different numbers are used.` },
  // Clues made of two smaller clues
  either: { holds: (c, a, b) => holds(a, c) !== holds(b, c), text: (a, b) => `Either ${inner(a)}, or ${inner(b)}, but not both.` },
  if: { holds: (c, a, b) => !holds(a, c) || holds(b, c), text: (a, b) => `If ${inner(a)}, then ${inner(b)}.` },
};

export function holds([type, ...rest], code) { return CLUES[type].holds(code, ...rest); }
export function text([type, ...rest]) { return CLUES[type].text(...rest); }

const cache = {};
// Every combination a safe could have.
export function combinations(size, repeats) {
  return (cache[`${size}${Boolean(repeats)}`] ??= Array.from({ length: size }).reduce((all) => all.flatMap((c) =>
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => repeats || !c.includes(d)).map((d) => [...c, d])), [[]]));
}

// Combinations that fit the clues. With a false clue, exactly one clue must be wrong.
export function solve({ size, repeats, lie }, clues) {
  return combinations(size, repeats).filter((c) => {
    let wrong = 0;
    for (const clue of clues) if (!holds(clue, c) && ++wrong > (lie ? 1 : 0)) return false;
    return wrong === (lie ? 1 : 0);
  });
}

const bits = (n) => { let k = 0; for (; n; n &= n - 1) k++; return k; };

// Prepares a safe so each next step can be found quickly.
export function study(level, clues) {
  const [code] = solve(level, clues);
  const all = combinations(level.size, level.repeats)
    .map((c) => ({ c, wrong: clues.reduce((m, clue, i) => (holds(clue, c) ? m : m | (1 << i)), 0) }));
  const groups = Array.from({ length: (1 << clues.length) - 1 }, (_, i) => i + 1).sort((a, b) => bits(a) - bits(b));
  return { ...level, clues, code, all, groups, full: (1 << clues.length) - 1 };
}
const names = (group) => Array.from({ length: 8 }, (_, i) => i).filter((i) => group & (1 << i));

// The easiest thing to work out next: a place in the combination, or a number that must be in it somewhere.
// It uses as few clues as possible. known: facts already found, as { at, digit } or { digit }.
// trusted: clues (as bits) known to be true, when one of the others is false.
export function nextFact(s, known, trusted = 0) {
  const fits = s.all.filter(({ c }) => known.every((f) => (f.at === undefined ? c.includes(f.digit) : c[f.at] === f.digit)));
  const isKnown = (f) => known.some((k) => k.at === f.at && k.digit === f.digit);
  for (const group of s.groups) {
    const left = fits.filter(({ wrong }) => {
      const w = wrong & group;
      if (!s.lie) return !w;
      return !(w & trusted) && bits(w) <= 1 && (group !== s.full || w);
    });
    const facts = [
      ...s.code.map((digit, at) => ({ at, digit })).filter((f) => left.every(({ c }) => c[f.at] === f.digit)),
      ...s.code.map((digit) => ({ digit })).filter((f) => left.every(({ c }) => c.includes(f.digit)) && !known.some((k) => k.digit === f.digit)),
    ].filter((f) => !isKnown(f));
    if (facts.length) return { ...facts[0], uses: names(group) };
  }
  return null;
}

// With a false clue: the smallest set of clues that can't all be true, so the false one is among them.
export function clash(s) {
  const group = s.groups.find((g) => s.all.every(({ wrong }) => wrong & g));
  return group ? { uses: names(group), trusted: s.full & ~group } : null;
}

// How much thinking a safe takes: steps that need more clues at once count for more.
export function effort(s) {
  const known = [];
  const first = s.lie ? clash(s) : null;
  let total = first ? 2 ** first.uses.length : 0, most = 0;
  while (known.filter((f) => f.at !== undefined).length < s.size) {
    const f = nextFact(s, known, first?.trusted);
    if (!f) return null;
    known.push(f);
    total += 2 ** (f.uses.length - 1);
    most = Math.max(most, f.uses.length);
  }
  return { total, most, clash: first?.uses.length ?? 0 };
}
