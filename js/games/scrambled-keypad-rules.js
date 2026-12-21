// Every way the keypad can be scrambled. To add one, write it here and use its name in a level.
//   params: every version. One is picked at random each time.
//   type(key, p, s): the digit that appears when a key is pressed.
//     s.press counts every press from 1, s.last is the last digit on the display (0 when empty),
//     s.place is where the digit will go on the display, from 1.
//   says(p): the pattern in words. hints(p): an experiment to try, then part of the answer.
const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const mix = (...lists) => lists.reduce((all, list) => all.flatMap((a) => list.map((b) => [...a, b])), [[]]);
const wrap = (n) => ((n % 10) + 10) % 10;
// Where each key is: [row, column]. 0 sits under 8.
const AT = { 1: [0, 0], 2: [0, 1], 3: [0, 2], 4: [1, 0], 5: [1, 1], 6: [1, 2], 7: [2, 0], 8: [2, 1], 9: [2, 2], 0: [3, 1] };
const keyAt = (r, c) => (r === 3 ? 0 : r * 3 + c + 1);
const grid = (move) => (k) => (k === 0 ? 0 : keyAt(...move(...AT[k])));
const mirror = grid((r, c) => [r, 2 - c]);
const flip = grid((r, c) => [2 - r, c]);
const half = grid((r, c) => [2 - r, 2 - c]);
const turn = grid((r, c) => [c, 2 - r]); // a quarter turn clockwise
const turnBack = grid((r, c) => [2 - c, r]);
const diagonal = grid((r, c) => [c, r]);
const shiftBy = (k, n) => wrap(k + n);
const by = (n) => (n > 0 ? `${n} more` : `${-n} less`);

export const PATTERNS = {
  up: { params: mix(span(1, 3)), type: (k, [n]) => shiftBy(k, n), says: ([n]) => `Each key types the number ${n} higher. After 9 it goes round to 0.`,
    hints: () => ["Press 1, then 2. Compare what appears with the key you pressed.", "Every key types a number that's the same amount higher."] },
  down: { params: mix(span(1, 3)), type: (k, [n]) => shiftBy(k, -n), says: ([n]) => `Each key types the number ${n} lower. Below 0 it goes round to 9.`,
    hints: () => ["Press 5. Is the number higher or lower?", "Every key types a number that's the same amount lower."] },
  shift: { params: mix([4, 5, 6, 7, 8, 9]), type: (k, [n]) => shiftBy(k, n), says: ([n]) => `Each key types the number ${n} higher, going round from 9 to 0.`,
    hints: () => ["Press 0. What appears tells you the whole pattern.", "Every key adds the same amount, then goes round past 9."] },
  mirror: { params: [[0]], type: (k) => mirror(k), says: () => "The keypad is mirrored left to right. The middle column stays the same.",
    hints: () => ["Press 1, then 2. Look at where the numbers sit on the keypad.", "Left and right have swapped."] },
  flip: { params: [[0]], type: (k) => flip(k), says: () => "The keypad is upside down: top and bottom rows swap. The middle row and 0 stay the same.",
    hints: () => ["Press 1, then 4. Look at where the numbers sit on the keypad.", "The top and bottom rows have swapped."] },
  row: { params: [[1], [2]], type: (k, [n]) => (k === 0 ? 0 : keyAt(AT[k][0], (AT[k][1] + n) % 3)), says: ([n]) => `Each key types the key ${n === 1 ? "to its right" : "two to its right"} in its row, going round to the start. 0 stays the same.`,
    hints: () => ["Press 1, 2 and 3. Where do the answers sit on the keypad?", "Numbers move along their own row."] },
  column: { params: [[1], [2]], type: (k, [n]) => (k === 0 ? 0 : keyAt((AT[k][0] + n) % 3, AT[k][1])), says: ([n]) => `Each key types the key ${n === 1 ? "below it" : "two below it"} in its column, going round to the top. 0 stays the same.`,
    hints: () => ["Press 1, 4 and 7. Where do the answers sit on the keypad?", "Numbers move along their own column."] },
  half: { params: [[0]], type: (k) => half(k), says: () => "The keypad is turned half way round. 5 and 0 stay the same.",
    hints: () => ["Press 1, then 6. Where are those answers on the keypad?", "1 and 9 have swapped places."] },
  pairs: { params: [[0]], type: (k) => (k % 2 ? wrap(k + 1) : wrap(k - 1)), says: () => "Keys swap in pairs: 1 and 2, 3 and 4, 5 and 6, 7 and 8, 9 and 0.",
    hints: () => ["Press 1, then 2, then 3.", "Each key has a partner it swaps with."] },
  either: { params: mix([-3, -2, -1, 1, 2, 3]), type: (k, [n]) => shiftBy(k, n), says: ([n]) => `Each key types the number that's ${by(n)}, going round between 9 and 0.`,
    hints: () => ["Press 5. One press tells you a lot.", "Every key moves the same distance."] },
  // Medium
  nine: { params: [[9], [10]], type: (k, [n]) => wrap(n - k), says: ([n]) => `Each key types ${n} minus the key${n === 10 ? ", and 0 stays 0" : ""}.`,
    hints: () => ["Press 1, 2 and 3. Which way do the answers go?", "When the key goes up, the number goes down."] },
  times: { params: [[3], [7], [9]], type: (k, [n]) => wrap(k * n), says: ([n]) => `Each key types the last digit of the key times ${n}.`,
    hints: () => ["Press 1, then 2. How far apart are the answers?", "Multiply the key by the same number, and keep only the last digit."] },
  timesPlus: { params: mix([3, 7, 9], span(1, 9)), type: (k, [n, m]) => wrap(k * n + m), says: ([n, m]) => `Each key types the last digit of the key times ${n}, plus ${m}.`,
    hints: ([, m]) => ["Press 0 first, then 1.", `Pressing 0 types ${m}. That's the amount added.`] },
  turn: { params: [[1], [-1]], type: (k, [d]) => (d > 0 ? turn(k) : turnBack(k)), says: ([d]) => `The 1 to 9 keys are turned a quarter turn ${d > 0 ? "clockwise" : "anticlockwise"}. 5 and 0 stay the same.`,
    hints: () => ["Press the four corner keys: 1, 3, 9 and 7.", "The whole block of 1 to 9 has been turned around 5."] },
  reading: { params: mix(span(1, 8)), type: (k, [n]) => (k === 0 ? 0 : ((k - 1 + n) % 9) + 1), says: ([n]) => `The keys 1 to 9 each type the number ${n} further on, going round from 9 to 1. 0 stays the same.`,
    hints: () => ["Press 0, then 9.", "0 doesn't move, and 9 goes round to the start."] },
  diagonal: { params: [[0]], type: (k) => diagonal(k), says: () => "The keypad is flipped along the line from 1 to 9: rows become columns. 1, 5, 9 and 0 stay the same.",
    hints: () => ["Press 2, then 3.", "1, 5 and 9 stay where they are."] },
  mirrorShift: { params: mix([-2, -1, 1, 2]), type: (k, [n]) => shiftBy(mirror(k), n), says: ([n]) => `The keypad is mirrored left to right, then each number is ${by(n)}.`,
    hints: () => ["Press 2, 5 and 8: they're in the middle column.", "Two things happen: a mirror, then a shift."] },
  columnMove: { params: [[1], [2]], type: (k, [n]) => (k === 0 ? 0 : keyAt(AT[k][0], (AT[k][1] + 3 - n) % 3)), says: ([n]) => `Each key types the key ${n === 1 ? "to its left" : "two to its left"} in its row, going round to the end. 0 stays the same.`,
    hints: () => ["Press 1, 4 and 7, down the left side.", "Numbers move along their own row."] },
  flipShift: { params: mix([1, 2, 3]), type: (k, [n]) => shiftBy(flip(k), n), says: ([n]) => `The keypad is upside down, then each number is ${n} more.`,
    hints: () => ["Press 4, 5 and 6, the middle row.", "Two things happen: top and bottom swap, then a shift."] },
  halfShift: { params: mix([-1, 1, 5]), type: (k, [n]) => shiftBy(half(k), n), says: ([n]) => `The keypad is turned half way round, then each number is ${by(n)}.`,
    hints: () => ["Press 5. It's the centre of the keypad.", "Two things happen: a half turn, then a shift."] },
  // Hard: the keypad changes as you type
  drift: { params: mix(span(0, 9)), type: (k, [n], s) => shiftBy(k, n + s.press - 1), says: ([n]) => `${n ? `The first press adds ${n}, and` : "The first press types the key, and"} every press adds 1 more than the one before.`,
    hints: () => ["Press the same key three times.", "The pattern changes by the same amount every time you press a key."] },
  sink: { params: mix(span(0, 9)), type: (k, [n], s) => shiftBy(k, n - s.press + 1), says: ([n]) => `${n ? `The first press adds ${n}, and` : "The first press types the key, and"} every press after that is 1 lower than the time before.`,
    hints: () => ["Press the same key three times.", "The pattern changes by the same amount every time you press a key."] },
  echo: { params: [[0]], type: (k, _, s) => shiftBy(k, s.last), says: () => "Each key adds the last digit on the display. On an empty display, keys type themselves.",
    hints: () => ["Start with an empty display. Then press a key twice.", "What's already on the display matters."] },
  place: { params: mix([1, 2, 3]), type: (k, [n], s) => shiftBy(k, n * s.place), says: ([n]) => `Each key adds ${n} times its place on the display: ${n} for the 1st digit, ${2 * n} for the 2nd, and so on.`,
    hints: () => ["Type a digit, delete it, and press the same key again. Then type two digits.", "Where the digit lands on the display matters, not how many times you've pressed."] },
  alternate: { params: mix(span(1, 4), span(1, 4)), type: (k, [a, b], s) => shiftBy(k, s.press % 2 ? a : -b), says: ([a, b]) => `Presses take turns: the 1st, 3rd, 5th... add ${a}, and the 2nd, 4th, 6th... take away ${b}.`,
    hints: () => ["Press the same key four times.", "Odd and even presses do different things."] },
  spin: { params: [[1], [-1]], type: (k, [d], s) => { let x = k; for (let i = 0; i < s.press % 4; i++) x = d > 0 ? turn(x) : turnBack(x); return x; },
    says: ([d]) => `The 1 to 9 keys turn a quarter turn ${d > 0 ? "clockwise" : "anticlockwise"} after every press. 5 and 0 stay the same.`,
    hints: () => ["Press 1 four times.", "The keypad is turning around 5 as you type."] },
  minus: { params: [[0]], type: (k, _, s) => shiftBy(k, -s.last), says: () => "Each key takes away the last digit on the display, going round below 0. On an empty display, keys type themselves.",
    hints: () => ["Start with an empty display, press a key, then press 0.", "What's already on the display matters."] },
  driftTimes: { params: mix([3, 7, 9]), type: (k, [n], s) => wrap(k * n + s.press - 1), says: ([n]) => `Each key types the last digit of the key times ${n}, plus 1 more for every press before it.`,
    hints: ([n]) => ["Press 0 three times, then press 1.", `It multiplies the key by ${n}. Then something grows with every press.`] },
  swapTurns: { params: mix([-2, -1, 1, 2]), type: (k, [n], s) => (s.press % 2 ? shiftBy(k, n) : mirror(k)), says: ([n]) => `Presses take turns: the 1st, 3rd, 5th... are ${by(n)}, and the 2nd, 4th, 6th... are mirrored left to right.`,
    hints: () => ["Press 1 four times, then 2 twice.", "Odd presses shift the number. Even presses mirror the keypad."] },
  echoMirror: { params: [[0]], type: (k, _, s) => shiftBy(mirror(k), s.last), says: () => "The keypad is mirrored left to right, then adds the last digit on the display.",
    hints: () => ["Start with an empty display and press 2, then 1.", "Two things: a mirror, then what's already on the display is added."] },
};
