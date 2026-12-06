const Model = (() => {
  const pairs = [
      [
        [0, 1],
        [2, 3],
      ],
      [
        [0, 3],
        [1, 2],
      ],
      [
        [0, 2],
        [1, 3],
      ],
    ],
    start = [
      [204, 158],
      [651, 127],
      [708, 409],
      [243, 425],
    ];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function edges(p, j, mode) {
    const a = pairs[mode];
    return [
      [p[a[0][0]], j[0]],
      [p[a[0][1]], j[0]],
      [j[0], j[1]],
      [p[a[1][0]], j[1]],
      [p[a[1][1]], j[1]],
    ];
  }
  function length(p, j, mode) {
    return edges(p, j, mode).reduce((s, [a, b]) => s + dist(a, b), 0);
  }
  function medianStep(q, neighbors) {
    const w = neighbors.map((v) => 1 / Math.max(0.001, dist(v, q))),
      sum = w.reduce((a, b) => a + b);
    return q.map(
      (v, i) =>
        0.25 * v +
        (0.75 * neighbors.reduce((s, n, j) => s + n[i] * w[j], 0)) / sum,
    );
  }
  function step(p, j, mode) {
    const a = pairs[mode],
      first = medianStep(j[0], [p[a[0][0]], p[a[0][1]], j[1]]);
    return [first, medianStep(j[1], [p[a[1][0]], p[a[1][1]], first])];
  }
  function initial(p, mode) {
    return pairs[mode].map((pair, k) => [
      (p[pair[0]][0] + p[pair[1]][0]) / 2 + (k ? -13 : 13),
      (p[pair[0]][1] + p[pair[1]][1]) / 2 + (k ? -34 : 34),
    ]);
  }
  return { pairs, start, edges, length, step, initial, dist };
})();
if (typeof module !== "undefined") module.exports = Model;
