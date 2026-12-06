const Domino = (() => {
  const names = [
    "East",
    "South-east",
    "South",
    "South-west",
    "West",
    "North-west",
    "North",
    "North-east",
  ];
  const directions = names.map((_, i) => ({
    x: Math.cos((i * Math.PI) / 4),
    y: Math.sin((i * Math.PI) / 4),
  }));
  const key = (x, y) => x + "," + y;
  function waves(stones, starter) {
    const byId = new Map(stones.map((s) => [key(s.x, s.y), s]));
    if (!byId.has(starter)) return [];
    const seen = new Set([starter]),
      result = [[starter]];
    while (true) {
      const next = [];
      for (const id of result.at(-1)) {
        const s = byId.get(id),
          d = directions[s.dir];
        for (const target of stones) {
          const k = key(target.x, target.y);
          if (seen.has(k)) continue;
          const dx = target.x - s.x,
            dy = target.y - s.y,
            dist = Math.hypot(dx, dy);
          if (dist > 1.5 || dist === 0) continue;
          const dot = (dx * d.x + dy * d.y) / dist;
          if (dot >= 0.69) {
            seen.add(k);
            next.push(k);
          }
        }
      }
      if (!next.length) return result;
      result.push(next);
    }
  }
  function fork() {
    const coords = [
      [1, 3, 0],
      [2, 3, 0],
      [3, 3, 0],
      [4, 2, 7],
      [5, 1, 0],
      [6, 1, 0],
      [7, 1, 0],
      [4, 4, 1],
      [5, 5, 0],
      [6, 5, 0],
      [7, 5, 0],
      [9, 5, 0],
      [10, 5, 0],
    ];
    return coords.map(([x, y, dir], i) => ({
      x,
      y,
      dir,
      paint: i < 3 ? "ivory" : i < 7 ? "mint" : "coral",
    }));
  }
  return { names, directions, key, waves, fork };
})();
if (typeof module !== "undefined") module.exports = Domino;
