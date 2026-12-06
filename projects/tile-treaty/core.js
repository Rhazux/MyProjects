const size = 5,
  dirs = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1],
  ],
  library = [0, 5, 10, 3, 6, 12, 9, 15],
  names = [
    "Courtyard",
    "North reach",
    "East reach",
    "Dawn bend",
    "Mill bend",
    "Dusk bend",
    "Hill bend",
    "Exchange",
  ];
function adjacent(cell, d) {
  const row = Math.floor(cell / size) + dirs[d][0],
    col = (cell % size) + dirs[d][1];
  return row >= 0 && row < size && col >= 0 && col < size
    ? row * size + col
    : -1;
}
function propagate(tiles, placed) {
  const all = tiles.map((_, i) => i),
    domains = Array.from({ length: size * size }, (_, i) =>
      placed[i] === null ? [...all] : [placed[i]],
    );
  let changed = true;
  while (changed) {
    changed = false;
    for (let cell = 0; cell < domains.length; cell++) {
      for (let d = 0; d < 4; d++) {
        const n = adjacent(cell, d);
        if (n < 0) continue;
        const opp = (d + 2) % 4,
          kept = domains[cell].filter((t) =>
            domains[n].some(
              (u) => ((tiles[t] >> d) & 1) === ((tiles[u] >> opp) & 1),
            ),
          );
        if (kept.length === domains[cell].length) continue;
        domains[cell] = kept;
        changed = true;
        if (!kept.length) return { domains, conflict: [cell, n] };
      }
    }
  }
  return { domains, conflict: [] };
}
function complete(tiles, placed, budget = { left: 700 }) {
  if (budget.left-- <= 0) return null;
  const result = propagate(tiles, placed);
  if (result.conflict.length) return null;
  let cell = -1;
  for (let i = 0; i < result.domains.length; i++)
    if (
      result.domains[i].length > 1 &&
      (cell < 0 || result.domains[i].length < result.domains[cell].length)
    )
      cell = i;
  if (cell < 0) return result.domains.map((row) => row[0]);
  const options = result.domains[cell],
    attempted = new Set();
  for (let j = 0; j < options.length && budget.left > 0; j++) {
    const type = options[(j + cell * 3) % options.length],
      next = [...placed];
    if (attempted.has(tiles[type])) continue;
    attempted.add(tiles[type]);
    next[cell] = type;
    const solution = complete(tiles, next, budget);
    if (solution) return solution;
  }
  return null;
}

const Model = { size, dirs, library, names, adjacent, propagate, complete };
if (typeof module !== "undefined") module.exports = Model;
