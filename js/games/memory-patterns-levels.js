// The pattern is random every time, so a level only describes its difficulty.
// size: tiles along each side. length: tiles to remember. beat: milliseconds each tile stays lit.
// together: all tiles light at once and the order doesn't matter. Otherwise they light one by one.
// Twists, which can be combined:
//   reverse: tap in the opposite order      mirror: tap with left and right swapped
//   turn: the board turns before you tap    decoys: how many crossed tiles to ignore
// Add new levels at the end.
export default [
  { tier: "Easy", size: 3, length: 3, beat: 650, together: true },
  { tier: "Easy", size: 3, length: 3, beat: 650 },
  { tier: "Easy", size: 3, length: 4, beat: 600 },
  { tier: "Easy", size: 4, length: 5, beat: 600, together: true },
  { tier: "Easy", size: 3, length: 5, beat: 550 },
  { tier: "Easy", size: 3, length: 3, beat: 600, reverse: true },
  { tier: "Easy", size: 3, length: 4, beat: 600, reverse: true },
  { tier: "Easy", size: 4, length: 6, beat: 550, together: true },
  { tier: "Easy", size: 4, length: 5, beat: 550 },
  { tier: "Easy", size: 4, length: 4, beat: 550, reverse: true },

  { tier: "Medium", size: 3, length: 3, beat: 600, mirror: true },
  { tier: "Medium", size: 4, length: 4, beat: 600, mirror: true },
  { tier: "Medium", size: 3, length: 3, beat: 600, decoys: 2 },
  { tier: "Medium", size: 4, length: 4, beat: 550, decoys: 3 },
  { tier: "Medium", size: 4, length: 5, beat: 600, together: true, mirror: true },
  { tier: "Medium", size: 3, length: 3, beat: 650, turn: true },
  { tier: "Medium", size: 3, length: 4, beat: 600, turn: true },
  { tier: "Medium", size: 4, length: 5, beat: 550, reverse: true },
  { tier: "Medium", size: 4, length: 5, beat: 600, together: true, turn: true },
  { tier: "Medium", size: 4, length: 5, beat: 550, mirror: true },

  { tier: "Hard", size: 3, length: 4, beat: 600, mirror: true, reverse: true },
  { tier: "Hard", size: 4, length: 4, beat: 600, turn: true },
  { tier: "Hard", size: 4, length: 4, beat: 550, decoys: 3, reverse: true },
  { tier: "Hard", size: 5, length: 8, beat: 550, together: true },
  { tier: "Hard", size: 4, length: 4, beat: 600, decoys: 3, mirror: true },
  { tier: "Hard", size: 4, length: 4, beat: 600, turn: true, reverse: true },
  { tier: "Hard", size: 4, length: 5, beat: 550, mirror: true, reverse: true },
  { tier: "Hard", size: 4, length: 4, beat: 600, decoys: 3, turn: true },
  { tier: "Hard", size: 4, length: 5, beat: 550, decoys: 3, reverse: true, mirror: true },
  { tier: "Hard", size: 4, length: 5, beat: 550, decoys: 3, turn: true, reverse: true },
];
