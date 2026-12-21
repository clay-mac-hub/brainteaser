// Every kind of rule the machine can follow. To add one, write it here and use its name in a level.
//   takes: "one" number, "two" numbers, or "memory" (one number, but earlier ones matter)
//   params: every version of the rule. One is picked at random each time a level is played
//   run(x, p, last, turn): what comes out. For "two", x is [first, second].
//     last is the previous number in (0 at the start), and turn counts from 1
//   kind(x, p, last, turn): which part of the rule applies, so predictions can cover every part
//   says(p): the rule in words. hints(p): an experiment to try, then part of the answer
const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const mix = (...lists) => lists.reduce((all, list) => all.flatMap((a) => list.map((b) => [...a, b])), [[]]);
const odd = (n) => n % 2 === 1;
const digits = (n) => [...String(n)].map(Number);
const digitSum = (n) => digits(n).reduce((a, b) => a + b, 0);
const big = Math.max, small = Math.min;

export const RULES = {
  // One number in
  add: {
    takes: "one", params: mix(span(4, 19)), run: (x, [a]) => x + a,
    says: ([a]) => `Add ${a}.`,
    hints: () => ["Put in 0. What does the machine do to nothing at all?", "It adds the same amount every time."],
  },
  times: {
    takes: "one", params: mix(span(3, 9)), run: (x, [a]) => x * a,
    says: ([a]) => `Multiply by ${a}.`,
    hints: () => ["Put in 1, then 2. How much more comes out?", "It's a single multiplication."],
  },
  timesPlus: {
    takes: "one", params: mix(span(2, 7), span(1, 9)), run: (x, [a, b]) => x * a + b,
    says: ([a, b]) => `Multiply by ${a}, then add ${b}.`,
    hints: ([, b]) => ["Put in 0, then 1. Each one shows you a different part of the rule.", `The last step adds ${b}.`],
  },
  from: {
    takes: "one", params: mix(span(100, 150)), run: (x, [a]) => a - x,
    says: ([a]) => `Take the number away from ${a}.`,
    hints: () => ["When you put in more, do you get more or less?", "What goes in and what comes out always add up to the same total."],
  },
  timesMinus: {
    takes: "one", params: mix(span(4, 9), span(1, 3)), run: (x, [a, b]) => x * a - b,
    says: ([a, b]) => `Multiply by ${a}, then take away ${b}.`,
    hints: ([, b]) => ["Put in 1, 2 and 3. How much does the answer grow each time?", `The last step takes away ${b}.`],
  },
  plusTimes: {
    takes: "one", params: mix(span(2, 6), span(3, 6)), run: (x, [a, b]) => (x + a) * b,
    says: ([a, b]) => `Add ${a}, then multiply by ${b}.`,
    hints: ([a]) => ["Everything that comes out divides evenly by the same number.", `The first step adds ${a}.`],
  },
  square: {
    takes: "one", params: [[0], [1], [2], [3]], run: (x, [a]) => x * x + a, top: 12,
    says: ([a]) => `Multiply the number by itself${a ? `, then add ${a}` : ""}.`,
    hints: () => ["Put in 1, 2, 3 and 4. Does the answer grow by the same amount each time?", "Put in 10. It's a big clue."],
  },
  squareLess: {
    takes: "one", params: mix(span(20, 60)), run: (x, [a]) => x * x + a, top: 12,
    says: ([a]) => `Multiply the number by itself, then add ${a}.`,
    hints: ([a]) => ["Put in 0 to see what the machine adds.", `Take ${a} away from everything that comes out, then look again.`],
  },
  nextTimes: {
    takes: "one", params: [[1], [2], [3]], run: (x, [a]) => x * (x + a), top: 12,
    says: ([a]) => `Multiply the number by ${a === 1 ? "the next number up" : `the number ${a} higher`}.`,
    hints: () => ["Divide what comes out by what went in.", "It multiplies your number by another number that grows with it."],
  },
  fromTimes: {
    takes: "one", params: mix([100, 120, 150, 200], span(2, 4)), run: (x, [a, b]) => a - x * b, top: 25,
    says: ([a, b]) => `Multiply by ${b}, then take the answer away from ${a}.`,
    hints: ([a]) => ["Put in 0, then 1. Watch how far the answer drops.", `It starts from ${a} and goes down.`],
  },
  oddEvenAdd: {
    takes: "one", params: mix(span(1, 5), span(10, 20)), run: (x, [a, b]) => x + (odd(x) ? a : b), kind: (x) => odd(x),
    says: ([a, b]) => `Odd numbers: add ${a}. Even numbers: add ${b}.`,
    hints: ([a]) => ["Put in 1, 2, 3 and 4. Two of them are treated differently.", `It adds ${a} to odd numbers.`],
  },
  oddEvenHalf: {
    takes: "one", params: mix(span(2, 5), span(0, 3)), run: (x, [a, b]) => (odd(x) ? x * a + b : x / 2), kind: (x) => odd(x),
    says: ([a, b]) => `Even numbers: halve them. Odd numbers: multiply by ${a}${b ? `, then add ${b}` : ""}.`,
    hints: () => ["Try several even numbers first, and leave the odd ones for later.", "Even numbers get halved."],
  },
  digitSum: {
    takes: "one", params: [[0], [1], [2], [3], [4], [5]], run: (x, [a]) => digitSum(x) + a, top: 99, from: 11,
    says: ([a]) => `Add the digits together${a ? `, then add ${a}` : ""}.`,
    hints: () => ["Compare 25 with 52.", "It doesn't care how big the number is, only which digits it has."],
  },
  threshold: {
    takes: "one", params: mix(span(8, 20), [2, 3], span(1, 9)), run: (x, [t, a, b]) => (x < t ? x * a : x + b), kind: (x, [t]) => x < t,
    edge: ([t]) => [t - 1, t], says: ([t, a, b]) => `Below ${t}: multiply by ${a}. From ${t} up: add ${b}.`,
    hints: ([t]) => ["Compare a small number with a big one, then find where the change happens.", `The change happens at ${t}.`],
  },
  plusDigits: {
    takes: "one", params: [[1], [2]], run: (x, [a]) => x + a * digitSum(x), top: 60, from: 11,
    says: ([a]) => `Add the digits together${a > 1 ? ", double that" : ""}, then add it to the number.`,
    hints: () => ["Put in 10, then 19, then 20. How much gets added each time?", "The amount it adds comes from the number's own digits."],
  },
  reverse: {
    takes: "one", params: mix(span(0, 5)), run: (x, [a]) => Number(digits(x).reverse().join("")) + a, top: 99, from: 12,
    says: ([a]) => `Swap the digits around${a ? `, then add ${a}` : ""}.`,
    hints: () => ["Single digits won't tell you much. Try 12, then 13, then 31.", "Look at the order of the digits."],
  },
  roundUp: {
    takes: "one", params: mix(span(4, 9)), run: (x, [a]) => Math.ceil(x / a) * a, top: 50, kind: (x, [a]) => x % a === 0,
    says: ([a]) => `Go up to the next multiple of ${a}. Multiples of ${a} stay the same.`,
    hints: () => ["Put in several numbers in a row. Some of them give the same answer.", "Everything that comes out is in the same times table."],
  },
  remainder: {
    takes: "one", params: mix(span(4, 9)), run: (x, [a]) => x % a, top: 60, from: 10,
    says: ([a]) => `Divide by ${a} and keep only the remainder.`,
    hints: () => ["Count up one at a time and watch for a pattern that starts over.", "It's what is left after sharing equally."],
  },
  threes: {
    takes: "one", params: mix([3, 4, 5], [2, 3], span(1, 9)), run: (x, [m, a, b]) => (x % m === 0 ? x * a : x + b), kind: (x, [m]) => x % m === 0,
    says: ([m, a, b]) => `Multiples of ${m}: multiply by ${a}. Everything else: add ${b}.`,
    hints: ([m]) => ["Put in the numbers from 1 to 6. Which ones don't fit?", `Multiples of ${m} are special.`],
  },
  tensUnits: {
    takes: "one", params: mix(span(2, 5)), run: (x, [a]) => Math.floor(x / 10) * a + (x % 10), top: 99, from: 11, kind: (x) => x % 10 > 4,
    says: ([a]) => `Multiply the first digit by ${a}, then add the second digit.`,
    hints: () => ["Compare 10, 20 and 30, then compare 20, 21 and 22.", "The two digits are treated differently."],
  },

  // Two numbers in
  weigh: {
    takes: "two", params: mix(span(2, 6), [1]), run: ([x, y], [a]) => x * a + y,
    says: ([a]) => `Multiply the first number by ${a}, then add the second.`,
    hints: () => ["Make one number 0 so you can study the other by itself.", "The second number is simply added."],
  },
  productPlus: {
    takes: "two", params: [[0], [1]], run: ([x, y], [w]) => x * y + (w ? y : x),
    says: ([w]) => `Multiply the two numbers, then add the ${w ? "second" : "first"} one.`,
    hints: () => ["Try 1 and 10, then 10 and 1.", "It starts by multiplying the two numbers together."],
  },
  gap: {
    takes: "two", params: mix(span(2, 6), span(0, 4)), run: ([x, y], [a, b]) => Math.abs(x - y) * a + b,
    says: ([a, b]) => `Find the difference between the two numbers, multiply by ${a}${b ? `, then add ${b}` : ""}.`,
    hints: () => ["Put in the same number twice.", "Only the distance between the two numbers matters."],
  },
  bigSmall: {
    takes: "two", params: mix(span(2, 5)), run: ([x, y], [a]) => big(x, y) * a + small(x, y), kind: ([x, y]) => x > y,
    says: ([a]) => `Multiply the bigger number by ${a}, then add the smaller one.`,
    hints: () => ["Swap your two numbers around. What changes?", "It cares which number is bigger, not which comes first."],
  },
  orderMatters: {
    takes: "two", params: [[0], [1], [2], [3]], run: ([x, y], [a]) => (x > y ? x - y : x + y) + a, kind: ([x, y]) => x > y,
    says: ([a]) => `If the first number is bigger, subtract the second. If not, add them.${a ? ` Then add ${a}.` : ""}`,
    hints: () => ["Try 9 and 2, then 2 and 9.", "When the first number is bigger, it subtracts."],
  },
  parity: {
    takes: "two", params: [[0], [1], [2], [3]], run: ([x, y], [a]) => (odd(x) === odd(y) ? x + y : x * y) + a, kind: ([x, y]) => odd(x) === odd(y),
    says: ([a]) => `Both odd or both even: add them. One of each: multiply them.${a ? ` Then add ${a}.` : ""}`,
    hints: () => ["Keep the first number the same and raise the second one step at a time.", "When both numbers are odd, or both even, it adds them."],
  },

  // One number in, but the machine remembers
  addLast: {
    takes: "memory", params: mix(span(1, 3), span(0, 5)), run: (x, [a, b], last) => x * a + last + b,
    says: ([a, b]) => `${a > 1 ? `Multiply by ${a}, then add` : "Add"} the previous number you put in${b ? `, then add ${b}` : ""}.`,
    hints: () => ["Put in the same number three times, then a different one twice.", "It adds the number you put in just before."],
  },
  alternate: {
    takes: "memory", params: mix(span(2, 9), span(2, 5)), run: (x, [a, b], _, turn) => (odd(turn) ? x + a : x * b), kind: (x, p, last, turn) => odd(turn),
    says: ([a, b]) => `Take turns: first add ${a}, next time multiply by ${b}, and repeat.`,
    hints: ([a]) => ["Put in the same number again and again.", `Every other turn, it adds ${a}.`],
  },
  climb: {
    takes: "memory", params: [[0], [1], [2], [3]], run: (x, [a], last) => (x > last ? x - last : x + last) + a, kind: (x, p, last) => x > last,
    says: ([a]) => `If the number is higher than the previous one, find the difference. If not, add them.${a ? ` Then add ${a}.` : ""}`,
    hints: () => ["Go up a few times, then go down a few times.", "When you go up, it gives the difference from the previous number."],
  },
  lastParity: {
    takes: "memory", params: mix(span(2, 4), span(3, 12)), run: (x, [a, b], last) => (odd(last) ? x * a : x + b), kind: (x, p, last) => odd(last),
    says: ([a, b]) => `If the previous number was odd, multiply by ${a}. If it was even, add ${b}.`,
    hints: () => ["Put in 4, 6, 4, then 5, 6, 4. What did the 5 change?", "It checks whether the previous number was odd or even."],
  },
};

// The numbers a prediction can use for a rule.
export function choices(rule) {
  if (rule.takes === "two") return mix(span(1, 12), span(1, 12)).filter(([x, y]) => x !== y);
  if (rule.takes === "memory") return span(2, 15);
  return span(rule.from ?? 2, rule.top ?? 30);
}
