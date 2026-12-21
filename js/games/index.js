// Every game in the app, in the order shown on the home screen.
import lightsOut from "./lights-out.js";
import numberSequences from "./number-sequences.js";

export const games = [lightsOut, numberSequences];

// Shown on the home screen until they are built.
export const comingSoon = [
  { name: "Code Breaker", tagline: "Crack the hidden color code" },
  { name: "Water Sort", tagline: "Pour until every tube matches" },
  { name: "Logic Grid", tagline: "Work out who has what" },
];
