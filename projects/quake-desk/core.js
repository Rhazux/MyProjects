const Model = (() => {
  const initial = () => ({ x: [0, 0, 0], v: [0, 0, 0] });
  function step(m, base, baseV, k, d, dt) {
    const force = m.x.map((p, i) => {
      const below = i ? m.x[i - 1] : base,
        belowV = i ? m.v[i - 1] : baseV;
      let f = k * (below - p) + d * (belowV - m.v[i]);
      if (i < 2) f += k * (m.x[i + 1] - p) + d * (m.v[i + 1] - m.v[i]);
      return f;
    });
    m.v = m.v.map((v, i) => v + force[i] * dt);
    m.x = m.x.map((x, i) => x + m.v[i] * dt);
    return m;
  }
  function pulse(t) {
    if (t < 0 || t >= 2) return 0;
    return (
      34 * Math.sin(2 * Math.PI * 1.35 * t) * Math.sin((Math.PI * t) / 2) ** 2
    );
  }
  return { initial, step, pulse };
})();
if (typeof module !== "undefined") module.exports = Model;
