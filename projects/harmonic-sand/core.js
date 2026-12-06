const Model = (() => {
  const unit = (x) => Math.max(0.006, Math.min(0.994, x));
  function field(x, y, m, n, mix) {
    const k = Math.PI;
    return (
      Math.cos(k * m * x) * Math.cos(k * n * y) -
      mix * Math.cos(k * n * x) * Math.cos(k * m * y)
    );
  }
  function seed(count, seed) {
    let state = seed >>> 0;
    function rand() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    return Array.from({ length: count }, () => ({
      x: 0.01 + 0.98 * rand(),
      y: 0.01 + 0.98 * rand(),
    }));
  }
  function settle(p, m, n, mix) {
    let { x, y } = p;
    for (let i = 0; i < 42; i++) {
      const val = field(x, y, m, n, mix);
      if (Math.abs(val) < 0.0008) break;
      const e = 0.00018;
      const gx =
          (field(x + e, y, m, n, mix) - field(x - e, y, m, n, mix)) / (2 * e),
        gy =
          (field(x, y + e, m, n, mix) - field(x, y - e, m, n, mix)) / (2 * e);
      const step = Math.min(
          0.025,
          Math.abs(val) / (Math.hypot(gx, gy) + 0.001),
        ),
        norm = Math.hypot(gx, gy) || 1;
      x = unit(x - ((Math.sign(val) * gx) / norm) * step);
      y = unit(y - ((Math.sign(val) * gy) / norm) * step);
    }
    return { x, y };
  }
  function energy(grains, m, n, mix) {
    return (
      grains.reduce((s, p) => s + Math.abs(field(p.x, p.y, m, n, mix)), 0) /
      Math.max(1, grains.length)
    );
  }
  return { unit, field, seed, settle, energy };
})();
if (typeof module !== "undefined") module.exports = Model;
