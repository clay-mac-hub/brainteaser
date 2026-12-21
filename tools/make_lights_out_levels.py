"""Makes js/games/lights-out-levels.js. Each level is checked to need exactly the number of taps listed.
Run from the project folder: python3 tools/make_lights_out_levels.py"""
import random

# (tier, grid size, fewest taps needed)
PLAN = (
    [("Easy", 3, t) for t in (1, 2, 2, 3, 3, 4, 4, 5, 5, 6)]
    + [("Medium", 4, t) for t in (4, 5, 5, 6, 6)]
    + [("Medium", 5, t) for t in (5, 6, 6, 7, 7)]
    + [("Hard", 5, t) for t in (8, 9, 10, 11, 12)]
    + [("Hard", 6, t) for t in (10, 12, 14, 16, 18)]
)

def mask(n, i):
    r, c = divmod(i, n)
    cells = [(r, c), (r-1, c), (r+1, c), (r, c-1), (r, c+1)]
    return sum(1 << (y*n + x) for y, x in cells if 0 <= y < n and 0 <= x < n)

def quiet_patterns(n):
    """Every set of taps that changes nothing; used to find the shortest solution."""
    basis, quiet = {}, [0]
    for i in range(n*n):
        v, combo = mask(n, i), 1 << i
        while v and v.bit_length() in basis:
            bv, bc = basis[v.bit_length()]
            v, combo = v ^ bv, combo ^ bc
        if v:
            basis[v.bit_length()] = (v, combo)
        else:
            quiet += [q ^ combo for q in quiet]
    return quiet

def make(n, taps, rng):
    quiet = quiet_patterns(n)
    while True:
        chosen = [n*n//2] if taps == 1 else rng.sample(range(n*n), taps)
        presses = sum(1 << i for i in chosen)
        if min(bin(presses ^ q).count("1") for q in quiet) == taps:
            board = 0
            for i in chosen:
                board ^= mask(n, i)
            return ["".join("#" if board >> (r*n + c) & 1 else "." for c in range(n)) for r in range(n)]

rng, seen, lines = random.Random(7), set(), []
for tier, n, taps in PLAN:
    rows = make(n, taps, rng)
    while tuple(rows) in seen:
        rows = make(n, taps, rng)
    seen.add(tuple(rows))
    lines.append('  { tier: "%s", rows: [%s] },' % (tier, ", ".join('"%s"' % r for r in rows)))

with open("js/games/lights-out-levels.js", "w") as f:
    f.write("// Each level is a drawing of the starting board: # is a light that is on, . is off.\n"
            "// Add new levels at the end. The app works out the fewest taps by itself.\n"
            "export default [\n" + "\n".join(lines) + "\n];\n")
print(len(lines), "levels written")
