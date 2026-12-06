const Model = (() => {
  const masses = [6, 9, 12, 5];
  function initial() {
    return [
      { bay: -2, side: 0, on: true },
      { bay: 0, side: -1, on: true },
      { bay: 1, side: 0, on: true },
      { bay: -1, side: 1, on: true },
    ];
  }
  function target(load) {
    let mass = 34,
      fore = 0,
      beam = 0;
    load.forEach((v, i) => {
      if (v.on) {
        mass += masses[i];
        fore += v.bay * masses[i];
        beam += v.side * masses[i];
      }
    });
    return { draft: mass * 0.65, trim: fore * 0.0036, heel: beam * 0.012 };
  }
  function approach(p, v, target, dt) {
    for (const k of ["draft", "trim", "heel"]) {
      v[k] += (30 * (target[k] - p[k]) - 8 * v[k]) * dt;
      p[k] += v[k] * dt;
    }
  }
  return { masses, initial, target, approach };
})();
if (typeof module !== "undefined") module.exports = Model;
