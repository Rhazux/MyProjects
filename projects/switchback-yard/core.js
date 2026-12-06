const Model = (() => {
  const actions = [
    ["feed", "west"],
    ["feed", "east"],
    ["west", "east"],
    ["east", "west"],
    ["west", "out"],
    ["east", "out"],
  ];
  const names = [
    "Receive to West",
    "Receive to East",
    "West to East",
    "East to West",
    "Dispatch West",
    "Dispatch East",
  ];
  function manifest(text) {
    const value = text.toUpperCase().replace(/[\s,]+/g, "");
    if (
      value.length < 2 ||
      value.length > 6 ||
      [...value].sort().join("") !== "ABCDEF".slice(0, value.length)
    )
      throw Error(
        "Use each wagon once, starting with A (for example B A D C).",
      );
    return value;
  }
  function start(target) {
    return { feed: [...target].sort().reverse(), west: [], east: [], out: [] };
  }
  function move(state, target, action) {
    const [from, to] = actions[action],
      wagon = state[from].at(-1);
    if (!wagon || (to === "out" && wagon !== target[state.out.length]))
      return null;
    return {
      ...state,
      [from]: state[from].slice(0, -1),
      [to]: [...state[to], wagon],
    };
  }
  function solve(state, target) {
    if (state.out.length === target.length) return [];
    const key = (s) =>
      [s.feed, s.west, s.east, s.out].map((a) => a.join("")).join("/");
    const queue = [{ state, parent: -1, action: -1 }],
      seen = new Set([key(state)]);
    for (let i = 0; i < queue.length; i++) {
      for (let a = 0; a < actions.length; a++) {
        const next = move(queue[i].state, target, a);
        if (!next || seen.has(key(next))) continue;
        seen.add(key(next));
        queue.push({ state: next, parent: i, action: a });
        if (next.out.length === target.length) {
          const path = [];
          for (
            let index = queue.length - 1;
            queue[index].parent !== -1;
            index = queue[index].parent
          )
            path.push(queue[index].action);
          return path.reverse();
        }
      }
    }
    return [];
  }
  return { actions, names, manifest, start, move, solve };
})();
if (typeof module !== "undefined") module.exports = Model;
