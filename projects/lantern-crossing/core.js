const Model = (() => {
  function parse(value) {
    const a = value
      .split(/[,\s]+/)
      .filter(Boolean)
      .map(Number);
    return a.length === 4 &&
      a.every((v) => Number.isInteger(v) && v >= 1 && v <= 30)
      ? a
      : null;
  }
  const bank = (state, i) => (state >> i) & 1,
    far = (state) => (state >> 4) & 1;
  function trip(state, group, times) {
    if (
      !group.length ||
      group.length > 2 ||
      new Set(group).size !== group.length ||
      group.some((i) => i < 0 || i > 3 || bank(state, i) !== far(state))
    )
      return null;
    const flip = group.reduce((v, i) => v | (1 << i), 16);
    return {
      state: state ^ flip,
      cost: Math.max(...group.map((i) => times[i])),
      group: [...group],
    };
  }
  function best(start, times) {
    const queue = [{ state: start, cost: 0, path: [] }],
      seen = new Set();
    while (queue.length) {
      queue.sort((a, b) => a.cost - b.cost);
      const n = queue.shift();
      if (seen.has(n.state)) continue;
      if (n.state === 31) return n;
      seen.add(n.state);
      for (let i = 0; i < 4; i++)
        for (let j = i; j < 4; j++) {
          const move = trip(n.state, i === j ? [i] : [i, j], times);
          if (move && !seen.has(move.state))
            queue.push({
              state: move.state,
              cost: n.cost + move.cost,
              path: [...n.path, move.group],
            });
        }
    }
    return null;
  }
  return { parse, bank, far, trip, best };
})();
if (typeof module !== "undefined") module.exports = Model;
