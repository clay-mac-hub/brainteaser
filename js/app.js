// The shell around every game: home screen, level picker, play screen.
import { games, comingSoon } from "./games/index.js";
import * as store from "./storage.js";

const app = document.getElementById("app");

// Small helper for building page elements.
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "onclick") el.addEventListener("click", value);
    else if (value === true) el.setAttribute(key, "");
    else if (value !== false && value != null) el.setAttribute(key, value);
  }
  el.append(...children.filter((c) => c != null));
  return el;
}

const stars = (got) =>
  h("span", { class: "stars", role: "img", "aria-label": `${got} of 3 stars` },
    ...[1, 2, 3].map((i) => h("span", { class: i <= got ? "star got" : "star" }, "★")));

const levelLink = (game, n) => `#/${game.id}/${n}`;

function showHome() {
  document.title = "Brainteaser";
  app.replaceChildren(
    h("header", { class: "hero" },
      h("h1", {}, "Brainteaser"),
      h("p", {}, "Puzzles that start easy and get properly hard.")),
    h("ul", { class: "games" },
      h("li", {},
        h("a", { class: "game mixed", href: "#/mixed" },
          h("span", { class: "game-name" }, "Mixed Bag"),
          h("span", { class: "game-tag" }, "A different game every time, at your level"),
          h("span", { class: "swatches", "aria-hidden": "true" },
            ...games.map((game) => h("span", { style: `background: ${game.color}` }))))),
      ...games.map((game) => {
        const solved = store.solvedCount(game);
        return h("li", {},
          h("a", { class: game.theme ? `game card-${game.theme}` : "game", href: `#/${game.id}`, style: `--accent: ${game.color}` },
            // A game with its own look gets a picture on its card too (see the css for card-<theme>).
            // A themed card has a picture on its left; Treasure Heist's is built from a few layers.
            ...(game.theme ? [h("span", { class: "card-art", "aria-hidden": "true" },
              ...(game.theme === "heist" ? [h("span", { class: "card-glow" }), h("span", { class: "card-cart" })] : []))] : []),
            h("span", { class: "game-name" }, game.name),
            h("span", { class: "game-tag" }, game.tagline),
            h("span", { class: "game-count" }, game.choose ? `${solved} solved` : `${solved} of ${game.levels.length}`)));
      }),
      ...comingSoon.map((game) =>
        h("li", { class: "game soon" },
          h("span", { class: "game-name" }, game.name),
          h("span", { class: "game-tag" }, game.tagline),
          h("span", { class: "game-count" }, "Coming soon")))));
}

const TIERS = ["Easy", "Medium", "Hard"];
const tierLink = (game, tier) => `#/${game.id}/${tier.toLowerCase()}`;

// For a game where the player picks a difficulty instead of unlocking levels.
function showChoose(game) {
  document.title = game.name;
  app.replaceChildren(
    h("nav", { class: "bar" }, h("a", { class: "back", href: "#/" }, "‹ All games")),
    h("h1", {}, game.name),
    h("p", { class: "how" }, game.howTo),
    h("ul", { class: "tiers" },
      ...TIERS.map((tier) => {
        const all = game.levels.filter((level) => level.tier === tier).length;
        const done = store.solvedCount(game, tier);
        return h("li", {},
          h("a", { class: "tier", href: tierLink(game, tier) },
            h("span", { class: "tier-name" }, tier),
            h("span", { class: "tier-count" }, `${done} of ${all} solved`),
            h("span", { class: "tier-bar", style: `--done: ${(done / all) * 100}%`, "aria-hidden": "true" })));
      })));
}

// A random puzzle at this difficulty: unsolved ones first, then ones without 3 stars,
// then any. Never one of the last few played.
const recent = [];
function pickIn(game, tier) {
  const all = game.levels.map((level, i) => (level.tier === tier ? i + 1 : 0)).filter(Boolean);
  const fresh = all.filter((n) => !recent.includes(n));
  const pool = fresh.length ? fresh : all;
  const n = randomFrom([
    pool.filter((k) => !store.starsFor(game.id, k)),
    pool.filter((k) => store.starsFor(game.id, k) < 3),
    pool,
  ].find((list) => list.length));
  recent.push(n);
  if (recent.length > 8) recent.shift();
  return n;
}

function showLevels(game) {
  if (game.choose) return showChoose(game);
  document.title = `${game.name} levels`;
  const open = store.highestOpen(game);
  const tiers = [];
  game.levels.forEach((level, i) => {
    if (tiers.at(-1)?.name !== level.tier) tiers.push({ name: level.tier, numbers: [] });
    tiers.at(-1).numbers.push(i + 1);
  });

  app.replaceChildren(
    h("nav", { class: "bar" }, h("a", { class: "back", href: "#/" }, "‹ All games")),
    h("h1", {}, game.name),
    h("p", { class: "how" }, game.howTo),
    ...tiers.map((tier) =>
      h("section", {},
        h("h2", {}, tier.name),
        h("ol", { class: "levels" },
          ...tier.numbers.map((n) => {
            if (n > open) {
              return h("li", {}, h("span", { class: "level locked", "aria-label": `Level ${n}, locked` }, String(n)));
            }
            const got = store.starsFor(game.id, n);
            const skipped = store.isSkipped(game.id, n);
            return h("li", {},
              h("a", {
                class: `level${got ? " solved" : ""}${!got && !skipped ? " current" : ""}`,
                href: levelLink(game, n),
              }, h("span", { class: "level-n" }, String(n)),
                got ? stars(got) : h("span", { class: "level-note" }, skipped ? "Skipped" : "Play")));
          })))));
}

// Mixed Bag: a random game, never the same one twice in a row, at the player's own level.
let lastMixed = null;

function showMixed() {
  const choices = games.filter((game) => game !== lastMixed);
  const game = randomFrom(choices);
  lastMixed = game;
  showPlay(game, mixedLevel(game), true);
  window.scrollTo(0, 0);
}

// The level the player is up to. Once a game is finished: skipped levels first,
// then levels without full stars, then anything.
function mixedLevel(game) {
  // Easy until 5 are solved, then Medium until 5 are solved, then Hard.
  if (game.choose) return pickIn(game, TIERS.find((tier) => store.solvedCount(game, tier) < 5) ?? "Hard");
  const current = store.highestOpen(game);
  if (!store.isPassed(game.id, current)) return current;
  const all = game.levels.map((_, i) => i + 1);
  const skipped = all.filter((n) => store.isSkipped(game.id, n));
  const improvable = all.filter((n) => store.starsFor(game.id, n) < 3);
  return randomFrom([skipped, improvable, all].find((list) => list.length));
}

const randomFrom = (list) => list[Math.floor(Math.random() * list.length)];

function showPlay(game, n, mixed = false) {
  const level = game.levels[n - 1];
  const kind = game.kindOf?.(level);
  // The how-to shows on level 1, or the first time a kind of puzzle comes up.
  const firstOfKind = kind && !game.levels.some((other, i) => game.kindOf(other).name === kind.name && store.starsFor(game.id, i + 1));
  document.title = game.choose ? `${game.name}, ${level.tier}` : `${game.name}, level ${n}`;
  app.style.setProperty("--accent", game.color);
  // A game with its own look (see "theme") restyles the whole play screen.
  if (game.theme) app.dataset.theme = game.theme;
  else delete app.dataset.theme;
  let usedHint = false;
  const title = mixed ? game.name : kind ? kind.name : `Level ${n}`;

  const status = h("p", { class: "status", role: "status" });
  const board = h("div", { class: "board" });
  const controls = h("div", { class: "controls" });
  const footer = h("div", { class: "footer" });
  const below = h("div", { class: "below" }); // spare room for a game, under the buttons

  app.replaceChildren(
    h("nav", { class: "bar" },
      mixed
        ? h("a", { class: "back", href: "#/" }, "‹ All games")
        : h("a", { class: "back", href: `#/${game.id}` }, game.choose ? "‹ Difficulty" : "‹ Levels"),
      h("span", { class: "bar-note" }, mixed && !game.choose ? `Level ${n}, ${level.tier}` : level.tier)),
    h("h1", { class: "play-title" + (title.length > 9 ? " long" : "") }, title),
    ...(kind && mixed ? [h("p", { class: "play-kind" }, kind.name)] : []),
    ...(kind ? (firstOfKind ? [h("p", { class: "how" }, kind.howTo)] : []) : n === 1 ? [h("p", { class: "how" }, game.howTo)] : []),
    status, board, controls, footer, below);

  // Each game reports its own progress text and result.
  const play = game.start(board, level, {
    onStatus(text) { status.textContent = text; },
    onWin: showWin,
    onLose: showLoss,
    below,
  });

  function drawControls() {
    controls.replaceChildren(
      ...(play.undo ? [h("button", { type: "button", onclick: () => play.undo() }, "Undo")] : []),
      ...(play.restart ? [h("button", { type: "button", onclick: () => play.restart() }, "Restart")] : []),
      h("button", { type: "button", onclick: () => { if (play.hint()) usedHint = true; } }, play.hintLabel ?? "Hint"));
    footer.replaceChildren(...skipButton());
  }

  // A list with the skip button, or an empty list when skipping doesn't apply.
  // In Mixed Bag, moving on to another game is free and leaves this level for later.
  function skipButton() {
    if (mixed) return [h("button", { type: "button", class: "quiet", onclick: showMixed }, "Try a different game")];
    if (game.choose) return [h("button", { type: "button", class: "quiet", onclick: () => showPlay(game, pickIn(game, level.tier)) }, "Different puzzle")];
    if (store.isPassed(game.id, n) || n >= game.levels.length) return [];
    const left = store.skipsLeft(game.id);
    return [h("button", {
      type: "button", class: "quiet", disabled: left <= 0,
      onclick() { if (store.skipLevel(game.id, n)) location.hash = levelLink(game, n + 1); },
    }, left > 0 ? `Skip this level (${left} left)` : "No skips left. Solve a skipped level to get one back.")];
  }
  drawControls();

  function showLoss(message) {
    status.textContent = message;
    controls.replaceChildren();
    const again = h("button", { type: "button", class: "primary", onclick: () => showPlay(game, n, mixed) }, "Try again");
    footer.replaceChildren(again, ...skipButton());
    again.focus({ preventScroll: true });
  }

  function showWin({ stars: got, message, tip }) {
    const earned = usedHint ? Math.min(got, 2) : got;
    store.saveWin(game.id, n, earned);
    const hasNext = n < game.levels.length;
    const next = mixed
      ? h("button", { type: "button", class: "primary", onclick: showMixed }, "Next puzzle")
      : game.choose
      ? h("button", { type: "button", class: "primary", onclick: () => { showPlay(game, pickIn(game, level.tier)); window.scrollTo(0, 0); } }, `Next ${level.tier.toLowerCase()} puzzle`)
      : h("a", {
          class: "primary", href: hasNext ? levelLink(game, n + 1) : `#/${game.id}`,
        }, hasNext ? "Next level" : "Back to levels");
    status.textContent = earned === 3 ? "Solved perfectly"
      : usedHint ? `${message}, with a hint`
      : `${message}. ${tip}`;
    controls.replaceChildren(stars(earned));
    footer.replaceChildren(
      next,
      game.choose && !mixed
        ? h("a", { class: "quiet", href: `#/${game.id}` }, "Change difficulty")
        : h("button", { type: "button", class: "quiet", onclick: () => showPlay(game, n, mixed) }, "Play again"));
    next.focus({ preventScroll: true });
  }
}

// The part of the address after # decides which screen shows.
function route() {
  const [, gameId, number] = location.hash.split("/");
  delete app.dataset.theme;
  const game = games.find((g) => g.id === gameId);
  if (game) app.style.setProperty("--accent", game.color);
  if (gameId === "mixed") showMixed();
  else if (!game) showHome();
  else if (!number) showLevels(game);
  else if (game.choose) {
    const tier = TIERS.find((t) => t.toLowerCase() === number);
    if (tier) showPlay(game, pickIn(game, tier));
    else showLevels(game);
  } else {
    const n = Number(number);
    if (Number.isInteger(n) && n >= 1 && n <= store.highestOpen(game)) showPlay(game, n);
    else showLevels(game);
  }
  window.scrollTo(0, 0);
}

store.prepare(games);
window.addEventListener("hashchange", route);
route();
