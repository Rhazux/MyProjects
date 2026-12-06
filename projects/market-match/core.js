const Model = (() => {
  const defaults = () => ({
    makers: [
      [0, 1, 2],
      [0, 2, 1],
      [1, 0, 2],
    ],
    stalls: [
      [1, 0, 2],
      [0, 2, 1],
      [2, 1, 0],
    ],
  });
  const initial = () => ({ next: [0, 0, 0], held: [-1, -1, -1], count: 0 });
  function advance(pref, state) {
    const maker = state.next.findIndex(
      (v, i) => !state.held.includes(i) && v < 3,
    );
    if (maker < 0) return null;
    const stall = pref.makers[maker][state.next[maker]],
      current = state.held[stall],
      accepted =
        current < 0 ||
        pref.stalls[stall].indexOf(maker) < pref.stalls[stall].indexOf(current);
    const next = state.next.slice(),
      held = state.held.slice();
    next[maker]++;
    if (accepted) held[stall] = maker;
    return {
      maker,
      stall,
      accepted,
      current,
      state: { held, next, count: state.count + 1 },
    };
  }
  function blocking(pref, held) {
    const pairs = [];
    for (let m = 0; m < 3; m++)
      for (let s = 0; s < 3; s++) {
        const own = held.indexOf(m);
        if (own < 0 || held[s] < 0 || own === s) continue;
        if (
          pref.makers[m].indexOf(s) < pref.makers[m].indexOf(own) &&
          pref.stalls[s].indexOf(m) < pref.stalls[s].indexOf(held[s])
        )
          pairs.push([m, s]);
      }
    return pairs;
  }
  function shift(list, i, d) {
    const j = i + d;
    if (j < 0 || j >= list.length) return list;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  }
  return { defaults, initial, advance, blocking, shift };
})();
if (typeof module !== "undefined") module.exports = Model;
