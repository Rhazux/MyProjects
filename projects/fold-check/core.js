const Model = (function () {
  const example = [
    "Tidal Almanac",
    "Harbour gates",
    "Low water",
    "Salt grass",
    "Stone pools",
    "The night ferry",
    "Moon tables",
    "Colophon",
  ];
  function impose(titles, right = false) {
    if (
      !titles.length ||
      titles.length > 32 ||
      titles.some((x) => !x.trim() || x.length > 80)
    )
      throw Error("Enter 1–32 nonempty page titles, each up to 80 characters.");
    const n = 4 * Math.ceil(titles.length / 4);
    return Array.from({ length: n / 4 }, (_, i) =>
      [
        [n - 2 * i, 1 + 2 * i],
        [2 + 2 * i, n - 1 - 2 * i],
      ].map((pair) => (right ? pair.reverse() : pair)),
    );
  }
  return { example, impose };
})();
if (typeof module !== "undefined") module.exports = Model;
