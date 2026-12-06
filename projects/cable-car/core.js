const Model = (() => {
  const terrain = [
    [0, 253],
    [62, 245],
    [149, 278],
    [244, 320],
    [327, 246],
    [390, 204],
    [458, 259],
    [532, 309],
    [615, 273],
    [695, 238],
    [760, 220],
  ];
  function ground(x) {
    const i = terrain.findIndex((p) => p[0] >= x);
    if (i <= 0) return i === 0 ? terrain[0][1] : terrain.at(-1)[1];
    const [a, b] = [terrain[i - 1], terrain[i]];
    return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  }
  const defaults = () => [
    { x: 225, height: 104 },
    { x: 404, height: 102 },
    { x: 554, height: 93 },
  ];
  const west = 48,
    east = 712,
    drop = 38;
  function supports(pylons) {
    return [{ x: west, height: 61 }, ...pylons, { x: east, height: 65 }].map(
      (p) => ({ ...p, y: ground(p.x) - p.height }),
    );
  }
  function sample(anchors, slack, x) {
    const i = Math.max(
        1,
        anchors.findIndex((p) => p.x >= x),
      ),
      a = anchors[i - 1],
      b = anchors[i],
      u = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x)));
    const y =
      a.y + (b.y - a.y) * u + (4 * u * (1 - u) * slack * (b.x - a.x)) / 180;
    return { x, y, clearance: ground(x) - y - drop };
  }
  function survey(pylons, slack) {
    const anchors = supports(pylons);
    return Array.from({ length: east - west + 1 }, (_, i) =>
      sample(anchors, slack, i + west),
    );
  }
  return {
    ground,
    terrain,
    defaults,
    supports,
    sample,
    survey,
    west,
    east,
    drop,
  };
})();
if (typeof module !== "undefined") module.exports = Model;
