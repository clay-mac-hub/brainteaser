// Each tube is written from bottom to top, one letter per layer, and "" is an empty tube.
// Every color must appear exactly 4 times. Letters go from a to h.
// Special tubes: { layers, only: color }, { layers, lock: color } and { layers, exit: true }.
// The rules are explained in water-sort-rules.js. Add new levels at the end.
export default [
  { tier: "Easy", tubes: ["aaba", "bbba", ""] }, // shortest 4, obvious play wins 100%, twists 0, traps 0
  { tier: "Easy", tubes: ["cbaa", "cbca", "bcba", "", ""] }, // shortest 9, obvious play wins 100%, twists 0, traps 0
  { tier: "Easy", tubes: ["bcdc", "aadd", "cbba", "acbd", ""] }, // shortest 10, obvious play wins 68%, twists 0, traps 1
  { tier: "Easy", tubes: ["cdac", "abab", "dacc", "bbdd", ""] }, // shortest 10, obvious play wins 33%, twists 0, traps 2
  { tier: "Easy", tubes: ["bcdb", "bdca", "aabc", "cadd", ""] }, // shortest 11, obvious play wins 23%, twists 0, traps 1
  { tier: "Easy", tubes: ["eecd", "eecb", "aabd", "bcab", "cdad", ""] }, // shortest 13, obvious play wins 7%, twists 0, traps 3
  { tier: "Easy", tubes: ["aaca", "ddcb", "ddab", "bccb", ""] }, // shortest 11, obvious play wins 0%, twists 1, traps 5
  { tier: "Easy", tubes: ["eccc", "ebed", "eaad", "cbad", "bbad", ""] }, // shortest 14, obvious play wins 0%, twists 1, traps 7
  { tier: "Easy", tubes: ["bddc", "caac", "bbac", "dbad", ""] }, // shortest 12, obvious play wins 0%, twists 1, traps 6
  { tier: "Easy", tubes: ["ebcd", "bead", "cbac", "daae", "bced", ""] }, // shortest 17, obvious play wins 0%, twists 1, traps 6
  { tier: "Medium", tubes: ["ddbe", "beac", "caac", "eddb", "ebac", ""] }, // shortest 15, obvious play wins 0%, twists 1, traps 5
  { tier: "Medium", tubes: ["bfdc", "afea", "cfac", "bdee", "bfbd", "aced", ""] }, // shortest 20, obvious play wins 0%, twists 0, traps 13
  { tier: "Medium", tubes: ["baac", "bccd", "bbaa", "dcdd", "", { layers: "", only: "b" }] }, // shortest 11, obvious play wins 19%, twists 0, traps 1
  { tier: "Medium", tubes: ["bebb", "adbc", "eaec", "ecdc", "aadd", "", { layers: "", only: "a" }] }, // shortest 16, obvious play wins 0%, twists 1, traps 2
  { tier: "Medium", tubes: ["ecad", "abad", "dbee", "accc", "dbbe", "", { layers: "", only: "a" }] }, // shortest 15, obvious play wins 0%, twists 1, traps 2
  { tier: "Medium", tubes: ["adcb", "dbbd", "cccd", { layers: "baaa", lock: "d" }, ""] }, // shortest 9, obvious play wins 26%, twists 0, traps 3
  { tier: "Medium", tubes: ["aaeb", "ecdc", "abeb", "acbd", "eddc", "", { layers: "", lock: "e" }] }, // shortest 17, obvious play wins 0%, twists 0, traps 9
  { tier: "Medium", tubes: ["bbce", "baee", "ddad", "bdca", "ecca", "", { layers: "", lock: "e" }] }, // shortest 15, obvious play wins 0%, twists 1, traps 4
  { tier: "Medium", tubes: ["dbbe", "ccbd", "dcae", "daba", { layers: "eeca", lock: "d" }, "", { layers: "", only: "d" }] }, // shortest 17, obvious play wins 0%, twists 1, traps 5
  { tier: "Medium", tubes: ["abbc", "ddec", "dabe", "cdba", { layers: "aeec", lock: "d" }, "", { layers: "", only: "a" }] }, // shortest 17, obvious play wins 0%, twists 1, traps 5
  { tier: "Hard", tubes: ["dcad", "abad", "cbac", { layers: "cdbb", exit: true }, "", ""] }, // shortest 13, obvious play wins 27%, twists 0, traps 3
  { tier: "Hard", tubes: ["bcad", "aeeb", "ecad", "ecab", { layers: "ddbc", exit: true }, "", ""] }, // shortest 16, obvious play wins 0%, twists 1, traps 8
  { tier: "Hard", tubes: ["aceb", "bccd", "dbee", "baad", { layers: "daec", exit: true }, "", ""] }, // shortest 15, obvious play wins 1%, twists 1, traps 5
  { tier: "Hard", tubes: ["bddc", "abec", "beab", "deaa", { layers: "dcce", exit: true }, "", { layers: "", only: "b" }] }, // shortest 16, obvious play wins 0%, twists 1, traps 7
  { tier: "Hard", tubes: ["caab", "ceae", "abbd", { layers: "cdee", lock: "b" }, { layers: "cddb", exit: true }, "", ""] }, // shortest 16, obvious play wins 0%, twists 1, traps 9
  { tier: "Hard", tubes: ["eaea", "bbfa", "ebfd", "cdcd", "ccab", { layers: "fedf", exit: true }, "", { layers: "", only: "c" }] }, // shortest 20, obvious play wins 0%, twists 1, traps 7
  { tier: "Hard", tubes: ["bacd", "bdcf", "eaad", "ebbc", { layers: "dafe", lock: "b" }, { layers: "cfef", exit: true }, "", ""] }, // shortest 21, obvious play wins 0%, twists 2, traps 13
  { tier: "Hard", tubes: ["ddbb", "dcea", "cbdc", { layers: "aeea", lock: "b" }, { layers: "ebca", exit: true }, "", { layers: "", only: "d" }] }, // shortest 17, obvious play wins 0%, twists 1, traps 5
  { tier: "Hard", tubes: ["eaab", "cdcc", "dbed", "fbbe", { layers: "dfea", lock: "b" }, { layers: "acff", exit: true }, "", { layers: "", only: "d" }] }, // shortest 19, obvious play wins 0%, twists 1, traps 5
  { tier: "Hard", tubes: ["aced", "bceb", "dfaa", "bcfe", "cafb", { layers: "ddef", exit: true }, "", { layers: "", lock: "d" }, { layers: "", only: "d" }] }, // shortest 21, obvious play wins 0%, twists 1, traps 5
];
