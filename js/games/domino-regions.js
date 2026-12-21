import levels from "./domino-regions-levels.js";
import { load, satisfied, solve, tabs, tightest } from "./domino-regions-rules.js";

const COLORS = ["#e8879c", "#6fa8ea", "#e3b552", "#74c39a", "#a992e6", "#ec9670", "#54bfba", "#d192d3"];
const TURNS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // where the second half sits from the first
const EXPLAIN = {
  sum: (n) => `${n} adds up to ${n}`, "<": (n) => `<${n} less than ${n}`, ">": (n) => `>${n} more than ${n}`,
  "=": () => "= all the same", "!": () => "≠ all different",
};
// Which of the nine spots on a domino half have a dot.
const DOTS = ["", "4", "08", "048", "0268", "02468", "023568"];

function half(n) {
  const el = document.createElement("span");
  el.className = "half";
  el.innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true">${[...DOTS[n]].map((d) =>
    `<circle cx="${8 + (d % 3) * 7}" cy="${8 + Math.floor(d / 3) * 7}" r="2.7"/>`).join("")}</svg>`;
  return el;
}

// The outline of a region as one rounded shape, drawn slightly inside its squares.
// Coordinates use 100 units to a square.
function outline(cells) {
  const has = new Set(cells.map(({ x, y }) => `${x},${y}`));
  const next = new Map();
  for (const { x, y } of cells) {
    const add = (dx, dy, from, to) => { if (!has.has(`${x + dx},${y + dy}`)) next.set(from.join(), to); };
    add(0, -1, [x, y], [x + 1, y]);
    add(1, 0, [x + 1, y], [x + 1, y + 1]);
    add(0, 1, [x + 1, y + 1], [x, y + 1]);
    add(-1, 0, [x, y + 1], [x, y]);
  }
  const first = [...next.keys()][0].split(",").map(Number), points = [first];
  for (let at = next.get(first.join()); at.join() !== first.join(); at = next.get(at.join())) points.push(at);
  const inset = 4, bend = 24, n = points.length;
  let path = "";
  points.forEach(([x, y], i) => {
    const [px, py] = points[(i + n - 1) % n], [nx, ny] = points[(i + 1) % n];
    const a = [x - px, y - py], b = [nx - x, ny - y]; // directions in and out, inside is on the right
    if (a[0] === b[0] && a[1] === b[1]) return;
    const cx = x * 100 + inset * (-a[1] - b[1]), cy = y * 100 + inset * (a[0] + b[0]);
    path += `${path ? "L" : "M"}${cx - a[0] * bend} ${cy - a[1] * bend}Q${cx} ${cy} ${cx + b[0] * bend} ${cy + b[1] * bend}`;
  });
  return `${path}Z`;
}

function start(el, level, { onStatus, onWin }) {
  const p = load(level);
  const answer = solve(p, { enough: 1 }).found[0];
  let placed = p.dominoes.map(() => null); // [cell of first half, cell of second half]
  let turns = p.dominoes.map(() => 0);
  let picked = -1;
  let history = [];
  let hints = 0, hinted = false, done = false;
  let drag = null;

  const board = document.createElement("div");
  board.className = "region-board";
  board.style.setProperty("--wide", p.wide);
  board.style.setProperty("--high", p.high);
  const clue = document.createElement("p");
  clue.className = "clue region-clue";
  clue.setAttribute("aria-live", "polite");
  const tray = document.createElement("div");
  tray.className = "tray";
  el.append(board, clue, tray);

  // Give neighboring regions different colors.
  const colorOf = [];
  p.regions.forEach((region, r) => {
    const near = new Set(region.cells.flatMap((c) => p.near[c]).filter((c) => c >= 0).map((c) => colorOf[p.cells[c].region]));
    const open = COLORS.map((_, i) => i).filter((i) => !near.has(i));
    colorOf[r] = open.find((i) => !colorOf.includes(i)) ?? open[0];
  });

  const fill = (r) => (p.regions[r].kind === "free" ? "#48666f" : COLORS[colorOf[r]]);
  const shapes = p.regions.map((region) => outline(region.cells.map((c) => p.cells[c])));
  board.innerHTML = `<svg class="regions" viewBox="0 0 ${p.wide * 100} ${p.high * 100}" aria-hidden="true">${
    shapes.map((d, r) => `<path d="${d}" fill="${fill(r)}"/>`).join("")}</svg>`;

  const squares = p.cells.map(({ x, y }, c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "square";
    b.style.cssText = `--x: ${x}; --y: ${y}`;
    b.addEventListener("click", () => tapSquare(c));
    board.append(b);
    return b;
  });

  const signOf = ({ kind, total }) =>
    kind === "sum" ? String(total) : kind === "=" ? "=" : kind === "!" ? "≠" : `${kind}${total}`;
  // Each rule sits on a tab growing out of its region.
  const spots = tabs(p);
  const tags = p.regions.map((region, r) => {
    if (region.kind === "free") return null;
    const { x, y, side } = spots[r];
    const tag = document.createElement("span");
    tag.className = `tag on-${["right", "bottom", "left", "top"][side]}`;
    tag.style.cssText = `--x: ${x}; --y: ${y}; --region: ${fill(r)}`;
    tag.textContent = signOf(region);
    board.append(tag);
    return tag;
  });
  // A pair total sits between its two squares and points at both.
  const pairTags = p.pairs.map(({ x, y, way, total }) => {
    const tag = document.createElement("span");
    tag.className = `pair ${way}`;
    tag.style.cssText = `--x: ${x}; --y: ${y}`;
    tag.innerHTML = `<b>${total}</b>`;
    board.append(tag);
    return tag;
  });

  // Explain each kind of rule on this board, using one of its own numbers.
  const legend = document.createElement("div");
  const line = (html) => { const el = document.createElement("div"); el.innerHTML = html; legend.append(el); };
  line(`Tabs cover their whole region: ${["sum", "<", ">", "=", "!"].flatMap((k) => {
    const region = p.regions.find((g) => g.kind === k);
    return region ? [EXPLAIN[k](region.total).replace("<", "&lt;").replaceAll(" ", "&nbsp;")] : [];
  }).join(", ")}.${p.regions.some((g) => g.kind === "free") ? " Gray takes anything." : ""}`);
  if (p.pairs.length) line(`<span class="pair across"><b>${p.pairs[0].total}</b></span> just those two squares add up to ${p.pairs[0].total}.`);

  const pieces = p.dominoes.map(([a, b], i) => {
    const slot = document.createElement("div");
    slot.className = "slot";
    const piece = document.createElement("button");
    piece.type = "button";
    piece.className = "domino";
    piece.append(half(a), half(b));
    piece.addEventListener("pointerdown", (e) => grab(e, i));
    piece.addEventListener("pointermove", carry);
    piece.addEventListener("pointerup", drop);
    piece.addEventListener("pointercancel", cancel);
    // Pointers are handled above; this is for keyboards and screen readers.
    piece.addEventListener("click", (e) => { if (e.detail === 0) tapPiece(i); });
    slot.append(piece);
    tray.append(slot);
    return { slot, piece };
  });

  function values() {
    const out = Array(p.cells.length).fill(-1);
    placed.forEach((spot, i) => { if (spot) spot.forEach((c, k) => { out[c] = p.dominoes[i][k]; }); });
    return out;
  }

  function draw() {
    const now = values();
    pieces.forEach(({ slot, piece }, i) => {
      const spot = placed[i];
      piece.className = "domino";
      piece.style.transform = "";
      if (spot) {
        const [a, b] = spot.map((c) => p.cells[c]);
        const turn = TURNS.findIndex(([dx, dy]) => b.x - a.x === dx && b.y - a.y === dy);
        turns[i] = turn;
        piece.classList.add("down");
        piece.style.setProperty("--x", a.x);
        piece.style.setProperty("--y", a.y);
      }
      const home = spot ? board : slot;
      if (piece.parentNode !== home) home.append(piece);
      piece.style.setProperty("--turn", `${turns[i] * 90}deg`);
      piece.classList.toggle("picked", i === picked);
      piece.setAttribute("aria-pressed", i === picked);
      const [m, n] = p.dominoes[i];
      piece.setAttribute("aria-label", spot
        ? `Domino ${m} and ${n}, on the board. Press to take it back`
        : `Domino ${m} and ${n}, pointing ${["right", "down", "left", "up"][turns[i]]}. Press to ${i === picked ? "turn it" : "pick it up"}`);
    });
    squares.forEach((b, c) => {
      const { x, y, region } = p.cells[c];
      b.classList.remove("hinted");
      b.setAttribute("aria-label", `Row ${y + 1}, column ${x + 1}, ` +
        `${p.regions[region].kind === "free" ? "takes anything" : `region ${signOf(p.regions[region])}`}, ` +
        p.pairs.filter((g) => g.cells.includes(c)).map((g) => {
          const other = p.cells[g.cells.find((d) => d !== c)];
          return `adds up to ${g.total} with row ${other.y + 1}, column ${other.x + 1}, `;
        }).join("") + `${now[c] < 0 ? "empty" : now[c]}`);
    });
    const show = (tag, rule) => {
      if (!tag) return;
      const full = rule.cells.every((c) => now[c] >= 0), good = full && satisfied(rule, now);
      tag.classList.toggle("good", good);
      tag.classList.toggle("bad", full && !good);
    };
    p.regions.forEach((region, r) => show(tags[r], region));
    p.pairs.forEach((pair, k) => show(pairTags[k], pair));
    clue.replaceChildren(legend);
    hinted = false;
    const left = placed.filter((s) => !s).length;
    onStatus(left ? `${left} ${left === 1 ? "domino" : "dominoes"} to place` : "All placed, but a rule is broken");
    if (!left && p.groups.every((g) => satisfied(g, now))) win();
  }

  function win() {
    done = true;
    clue.textContent = "";
    onWin({ stars: Math.max(1, 3 - hints), message: "Solved", tip: "" });
  }

  function change(i, spot) {
    history.push([...placed]);
    placed[i] = spot;
    picked = -1;
    draw();
  }

  // The two squares a domino would cover with its first half on square c, or null.
  function spotFor(i, c, turn, now = values()) {
    const d = p.near[c]?.[turn] ?? -1;
    return d >= 0 && now[c] < 0 && now[d] < 0 ? [c, d] : null;
  }

  function tapPiece(i) {
    if (done) return;
    if (placed[i]) return change(i, null);
    if (picked === i) turns[i] = (turns[i] + 1) % 4;
    picked = i;
    draw();
  }

  // Puts the picked domino here, turning it if that's the only way it fits.
  function tapSquare(c) {
    if (done || picked < 0) return;
    for (let k = 0; k < 4; k++) {
      const spot = spotFor(picked, c, (turns[picked] + k) % 4);
      if (spot) return change(picked, spot);
    }
    clue.textContent = "There's no room for a domino there.";
  }

  function grab(e, i) {
    if (done || drag) return;
    drag = { i, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    pieces[i].piece.setPointerCapture(e.pointerId);
  }

  function carry(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    const { piece } = pieces[drag.i];
    piece.classList.add("held");
    piece.style.transform = `translate(${dx}px, ${dy}px) rotate(var(--turn))`;
  }

  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { i, moved } = drag;
    if (!moved) { drag = null; return tapPiece(i); }
    // Find the square under the middle of the first half.
    const box = pieces[i].piece.firstChild.getBoundingClientRect();
    const area = board.getBoundingClientRect();
    const size = area.width / p.wide;
    const x = Math.floor((box.left + box.width / 2 - area.left) / size);
    const y = Math.floor((box.top + box.height / 2 - area.top) / size);
    drag = null;
    const now = values();
    placed[i]?.forEach((c) => { now[c] = -1; });
    const c = p.at.get(`${x},${y}`);
    const spot = c === undefined ? null : spotFor(i, c, turns[i], now);
    if (spot) {
      if (spot.join() === placed[i]?.join()) return draw();
      return change(i, spot);
    }
    const outside = e.clientY > area.bottom || e.clientY < area.top || e.clientX < area.left || e.clientX > area.right;
    if (placed[i] && outside) return change(i, null);
    draw(); // no room, so it goes back where it was
  }

  function cancel() {
    if (!drag) return;
    drag = null;
    draw();
  }

  draw();
  return {
    undo() {
      if (done || !history.length) return;
      placed = history.pop();
      picked = -1;
      draw();
    },
    restart() {
      if (done) return;
      placed = p.dominoes.map(() => null);
      history = [];
      picked = -1;
      draw();
    },
    // Points out a misplaced domino, or shows where the next one goes.
    hint() {
      if (done || hinted) return false;
      const same = (a, b, i) => a.join() === b.join() ||
        (p.dominoes[i][0] === p.dominoes[i][1] && [...a].reverse().join() === b.join());
      const wrong = placed.findIndex((spot, i) => spot && !same(spot, answer[i], i));
      picked = -1;
      draw();
      hinted = true;
      hints++;
      if (wrong >= 0) {
        pieces[wrong].piece.classList.add("hinted");
        clue.textContent = "The outlined domino is in the wrong place.";
        return true;
      }
      const next = tightest(p, values(), placed).find((o) => same(o.cells, answer[o.domino], o.domino));
      pieces[next.domino].piece.classList.add("hinted");
      next.cells.forEach((c) => squares[c].classList.add("hinted"));
      clue.textContent = "The outlined domino goes in the outlined squares. Which way around?";
      return true;
    },
  };
}

export default {
  id: "domino-regions",
  name: "Domino Regions",
  tagline: "Make every region's rule true",
  howTo: "Drag every domino onto the board. Tap one to pick it up, and tap again to turn it. The tab on each colored region is a rule for all the dots in it.",
  color: "#f3e6cf",
  levels,
  start,
};
