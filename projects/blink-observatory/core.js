const Model = (() => {
  const stars = [
    { p: 2.35, name: "Mallow variable", color: "#c8a9ff" },
    { p: 3.75, name: "Ember binary", color: "#ffad7d" },
    { p: 1.75, name: "Vela pulse", color: "#91ddd5" },
  ];
  const phase = (time, period) => (((time / period) % 1) + 1) % 1;
  function signal(t, k) {
    const f = phase(t, stars[k].p),
      a = f * Math.PI * 2;
    if (k === 1)
      return (
        0.79 -
        0.56 * Math.exp(-((f - 0.25) ** 2) / 0.004) -
        0.28 * Math.exp(-((f - 0.74) ** 2) / 0.008)
      );
    if (k === 2)
      return (
        0.2 + 0.63 * Math.exp(-((f - 0.2) ** 2) / 0.018) + 0.09 * Math.sin(a)
      );
    return 0.53 + 0.24 * Math.cos(a) + 0.11 * Math.sin(2 * a);
  }
  function sample(t, k) {
    return { t, v: signal(t, k) + 0.026 * Math.sin(t * 23.13 + 0.5) };
  }
  function initial(k) {
    return Array.from({ length: 34 }, (_, i) =>
      sample(0.13 + ((i * 0.467 + 0.21 * Math.sin(i * 2.7)) % 15.8), k),
    );
  }
  function add(points, t, k) {
    const q = sample(t, k);
    return [...points.filter((p) => Math.abs(p.t - t) > 0.003), q].sort(
      (a, b) => a.t - b.t,
    );
  }
  return { stars, phase, signal, sample, initial, add };
})();
if (typeof module !== "undefined") module.exports = Model;
