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
      ...games.map((game) => {
        const solved = game.levels.filter((_, i) => store.starsFor(game.id, i + 1)).length;
        return h("li", {},
          h("a", { class: "game", href: `#/${game.id}`, style: `--accent: ${game.color}` },
            h("span", { class: "game-name" }, game.name),
            h("span", { class: "game-tag" }, game.tagline),
            h("span", { class: "game-count" }, `${solved} of ${game.levels.length}`)));
      }),
      ...comingSoon.map((game) =>
        h("li", { class: "game soon" },
          h("span", { class: "game-name" }, game.name),
          h("span", { class: "game-tag" }, game.tagline),
          h("span", { class: "game-count" }, "Coming soon")))));
}

function showLevels(game) {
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

function showPlay(game, n) {
  const level = game.levels[n - 1];
  document.title = `${game.name}, level ${n}`;
  let usedHint = false;

  const status = h("p", { class: "status", role: "status" });
  const board = h("div", { class: "board" });
  const controls = h("div", { class: "controls" });
  const footer = h("div", { class: "footer" });
  const below = h("div", { class: "below" }); // spare room for a game, under the buttons

  app.replaceChildren(
    h("nav", { class: "bar" },
      h("a", { class: "back", href: `#/${game.id}` }, "‹ Levels"),
      h("span", { class: "bar-note" }, level.tier)),
    h("h1", { class: "play-title" }, `Level ${n}`),
    ...(n === 1 ? [h("p", { class: "how" }, game.howTo)] : []),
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
      h("button", { type: "button", onclick: () => { if (play.hint()) usedHint = true; } }, "Hint"));
    footer.replaceChildren(...skipButton());
  }

  // A list with the skip button, or an empty list when skipping doesn't apply.
  function skipButton() {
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
    const again = h("button", { type: "button", class: "primary", onclick: () => showPlay(game, n) }, "Try again");
    footer.replaceChildren(again, ...skipButton());
    again.focus({ preventScroll: true });
  }

  function showWin({ stars: got, message, tip }) {
    const earned = usedHint ? Math.min(got, 2) : got;
    store.saveWin(game.id, n, earned);
    const hasNext = n < game.levels.length;
    const next = h("a", {
      class: "primary", href: hasNext ? levelLink(game, n + 1) : `#/${game.id}`,
    }, hasNext ? "Next level" : "Back to levels");
    status.textContent = earned === 3 ? "Solved perfectly"
      : usedHint ? `${message}, with a hint`
      : `${message}. ${tip}`;
    controls.replaceChildren(stars(earned));
    footer.replaceChildren(
      next,
      h("button", { type: "button", class: "quiet", onclick: () => showPlay(game, n) }, "Play again"));
    next.focus({ preventScroll: true });
  }
}

// The part of the address after # decides which screen shows.
function route() {
  const [, gameId, number] = location.hash.split("/");
  const game = games.find((g) => g.id === gameId);
  if (game) app.style.setProperty("--accent", game.color);
  if (!game) showHome();
  else if (!number) showLevels(game);
  else {
    const n = Number(number);
    if (Number.isInteger(n) && n >= 1 && n <= store.highestOpen(game)) showPlay(game, n);
    else showLevels(game);
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
