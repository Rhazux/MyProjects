const Model = (() => {
  const cols = 6,
    rows = 4,
    votes = [
      7, 8, 7, 3, 2, 4, 8, 6, 6, 3, 4, 4, 8, 7, 4, 6, 4, 4, 1, 2, 3, 7, 6, 7,
    ];
  function plan(blocks) {
    return votes.map((_, i) =>
      blocks
        ? Math.floor((i % 6) / 3) + 2 * Math.floor(Math.floor(i / 6) / 2)
        : Math.floor(i / 6),
    );
  }
  function edge(i) {
    const x = i % 6,
      y = Math.floor(i / 6);
    return [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ]
      .filter(([a, b]) => a >= 0 && a < 6 && b >= 0 && b < 4)
      .map(([a, b]) => b * 6 + a);
  }
  function tally(map) {
    return [0, 1, 2, 3].map((ward) => {
      const cells = votes.map((_, i) => i).filter((i) => map[i] === ward),
        pending = new Set(cells);
      let parts = 0;
      while (pending.size) {
        parts++;
        const todo = [pending.values().next().value];
        pending.delete(todo[0]);
        while (todo.length) {
          for (const i of edge(todo.pop())) if (pending.delete(i)) todo.push(i);
        }
      }
      const amber = cells.reduce((a, i) => a + votes[i], 0),
        pop = cells.length * 10;
      return {
        pop,
        parts,
        amber,
        teal: pop - amber,
        winner: amber * 2 === pop ? "tie" : amber * 2 > pop ? "amber" : "teal",
        valid: pop === 60 && parts === 1,
      };
    });
  }
  return { votes, plan, tally, edge };
})();
if (typeof module !== "undefined") module.exports = Model;
