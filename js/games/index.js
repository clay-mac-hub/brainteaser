// Every game in the app, in the order shown on the home screen.
import lightsOut from "./lights-out.js";
import codeBreaker from "./code-breaker.js";
import numberSequences from "./number-sequences.js";
import waterSort from "./water-sort.js";

export const games = [lightsOut, numberSequences, codeBreaker, waterSort];

// Shown on the home screen until they are built.
export const comingSoon = [
  { name: "Logic Grid", tagline: "Work out who has what" },
];
