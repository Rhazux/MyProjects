const Model = (() => {
  const maps = [
    [
      "############",
      "#S..#..*...#",
      "#.#.#.###..#",
      "#.#...#.*..#",
      "#..*#..#...#",
      "#....#.....#",
      "############",
    ],
    [
      "############",
      "#S....#...*#",
      "#.###.#.#..#",
      "#..*#...##.#",
      "###.#.#....#",
      "#.....#..*.#",
      "############",
    ],
  ];
  const directions = {
    up: [0, -1],
    down: [0, 1],
    left: [-1, 0],
    right: [1, 0],
  };
  function start(layout) {
    const rows = maps[layout];
    const crystals = [];
    let entrance;
    rows.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === "S") entrance = { x, y };
        if (v === "*") crystals.push(x + "," + y);
      }),
    );
    return { rows, entrance, crystals };
  }
  function advance(cave, p, dir) {
    const [dx, dy] = directions[dir],
      x = p.x + dx,
      y = p.y + dy;
    return cave.rows[y]?.[x] && cave.rows[y][x] !== "#" ? { x, y } : null;
  }
  function survey(cave, p, reach) {
    const found = [],
      queue = [{ ...p, d: 0 }],
      seen = new Set([p.x + "," + p.y]);
    for (let i = 0; i < queue.length; i++) {
      const c = queue[i];
      found.push(c);
      if (c.d === reach || cave.rows[c.y][c.x] === "#") continue;
      for (const [dx, dy] of Object.values(directions)) {
        const x = c.x + dx,
          y = c.y + dy,
          k = x + "," + y;
        if (cave.rows[y]?.[x] && !seen.has(k)) {
          seen.add(k);
          queue.push({ x, y, d: c.d + 1 });
        }
      }
    }
    return found;
  }
  return { maps, directions, start, advance, survey };
})();
if (typeof module !== "undefined") module.exports = Model;
