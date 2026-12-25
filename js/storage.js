// Remembers stars and skipped levels on this device.
const KEY = "brainteaser.v1";
export const MAX_SKIPS = 3;

let data = {};
try {
  data = JSON.parse(localStorage.getItem(KEY)) || {};
} catch { /* no saved progress, or saving is blocked */ }

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch { /* the game still works, it just won't remember */ }
}

function record(gameId) {
  return (data[gameId] ??= { stars: {}, skipped: [] });
}

// Clears a game's stars once when its levels have been replaced (see "version" in the game).
// A game that replaced others takes over their stars once (see "adopt" in the game).
export function prepare(games) {
  for (const { id, version = 1, adopt = [] } of games) {
    if (data[id] && (data[id].version || 1) !== version) data[id] = { stars: {}, skipped: [] };
    if (!data[id]) {
      for (const [old, start] of adopt) {
        for (const [n, got] of Object.entries(data[old]?.stars ?? {})) record(id).stars[Number(n) + start] = got;
        for (const n of data[old]?.skipped ?? []) record(id).skipped.push(n + start);
      }
    }
    if (version > 1) record(id).version = version;
  }
  save();
}

export const starsFor = (gameId, n) => record(gameId).stars[n] || 0;
export const isSkipped = (gameId, n) => record(gameId).skipped.includes(n);
export const skipsLeft = (gameId) => MAX_SKIPS - record(gameId).skipped.length;
export const isPassed = (gameId, n) => starsFor(gameId, n) > 0 || isSkipped(gameId, n);

// The level the player is up to: the one after the hardest level they have passed.
// Every level can be opened; this is the one the level page marks and Mixed Bag plays.
// After the last level is passed, it falls back to the first level not yet passed.
export function nextUp(game) {
  const count = game.levels.length;
  let top = 0;
  for (let n = 1; n <= count; n++) if (isPassed(game.id, n)) top = n;
  if (top < count) return top + 1;
  for (let n = 1; n <= count; n++) if (!isPassed(game.id, n)) return n;
  return count;
}

export const solvedCount = (game, tier) =>
  game.levels.filter((level, i) => (!tier || level.tier === tier) && starsFor(game.id, i + 1)).length;

export function saveWin(gameId, n, stars) {
  const r = record(gameId);
  r.stars[n] = Math.max(r.stars[n] || 0, stars);
  r.skipped = r.skipped.filter((x) => x !== n); // solving a skipped level returns the skip
  save();
}

export function skipLevel(gameId, n) {
  if (isPassed(gameId, n) || skipsLeft(gameId) <= 0) return false;
  record(gameId).skipped.push(n);
  save();
  return true;
}
