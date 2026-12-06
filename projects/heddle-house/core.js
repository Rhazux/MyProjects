const Heddle = (() => {
  function shaft(i, thread) {
    if (thread === "point") return [0, 1, 2, 3, 2, 1][i % 6];
    if (thread === "basket") return Math.floor(i / 2) % 4;
    return i % 4;
  }
  function pick(mask, thread, yarn) {
    return {
      yarn,
      over: Array.from({ length: 28 }, (_, i) =>
        Boolean(mask & (1 << shaft(i, thread))),
      ),
    };
  }
  function example() {
    return Array.from({ length: 15 }, (_, i) =>
      pick([3, 6, 12, 9][i % 4], "point", i % 6 < 3 ? "#bf4358" : "#eba73c"),
    );
  }
  return { shaft, pick, example };
})();
if (typeof module !== "undefined") module.exports = Heddle;
