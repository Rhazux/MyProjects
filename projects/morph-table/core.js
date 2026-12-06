const Morph = (() => {
  const manta = [
    [0, -0.52],
    [0.26, -0.37],
    [0.97, -0.72],
    [0.87, -0.08],
    [0.48, 0.31],
    [0.13, 0.37],
    [0, 0.98],
    [-0.13, 0.37],
    [-0.48, 0.31],
    [-0.87, -0.08],
    [-0.97, -0.72],
    [-0.26, -0.37],
  ];
  const leaf = [
    [0, -0.99],
    [0.23, -0.52],
    [0.61, -0.77],
    [0.54, -0.22],
    [0.96, -0.3],
    [0.71, 0.32],
    [0.09, 0.49],
    [0.01, 0.96],
    [-0.12, 0.47],
    [-0.76, 0.4],
    [-0.96, -0.19],
    [-0.4, -0.17],
  ];
  function originals() {
    return [manta, leaf].map((shape) => shape.map((p) => [...p]));
  }
  function swap(map, source, target) {
    const copy = [...map],
      other = copy.indexOf(target);
    [copy[source], copy[other]] = [copy[other], copy[source]];
    return copy;
  }
  function blend(a, b, map, t) {
    return a.map((p, i) => p.map((v, k) => v * (1 - t) + b[map[i]][k] * t));
  }
  return { originals, swap, blend };
})();
if (typeof module !== "undefined") module.exports = Morph;
