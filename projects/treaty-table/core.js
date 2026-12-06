const Model = (() => {
  const ids = [0, 1, 2];
  function count(groups, tiebreak = null) {
    let active = ids.slice();
    const rounds = [],
      total = groups.reduce((sum, g) => sum + g.weight, 0);
    while (active.length) {
      const votes = [0, 0, 0];
      groups.forEach((g) => {
        const first = g.order.find((i) => active.includes(i));
        votes[first] += g.weight;
      });
      rounds.push({ active: active.slice(), votes });
      const winner = active.find((i) => votes[i] * 2 > total);
      if (winner !== undefined) return { rounds, total, winner, tied: [] };
      const low = Math.min(...active.map((i) => votes[i])),
        tied = active.filter((i) => votes[i] === low);
      if (tied.length === active.length)
        return { rounds, total, winner: null, tied, finalTie: true };
      if (tied.length > 1 && !tied.includes(tiebreak))
        return { rounds, total, winner: null, tied, finalTie: false };
      const out = tied.length === 1 ? tied[0] : tiebreak;
      rounds.at(-1).eliminated = out;
      active = active.filter((i) => i !== out);
    }
  }
  function plurality(round) {
    const high = Math.max(...round.votes);
    return ids.filter((i) => round.votes[i] === high);
  }
  function pairwise(groups) {
    return ids.map((a) =>
      ids.map((b) =>
        groups.reduce(
          (sum, g) =>
            sum + (g.order.indexOf(a) < g.order.indexOf(b) ? g.weight : 0),
          0,
        ),
      ),
    );
  }
  function shift(order, from, by) {
    const to = from + by;
    if (to < 0 || to >= order.length) return order.slice();
    const result = order.slice();
    [result[from], result[to]] = [result[to], result[from]];
    return result;
  }
  return { ids, count, plurality, pairwise, shift };
})();
if (typeof module !== "undefined") module.exports = Model;
