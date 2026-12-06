const Model = (() => {
  function poles(m) {
    const dx = 46 * Math.cos(m.a),
      dy = 46 * Math.sin(m.a);
    return [
      [m.x + dx, m.y + dy, 1],
      [m.x - dx, m.y - dy, -1],
    ];
  }
  function field(ms, x, y) {
    let u = 0,
      v = 0;
    for (const m of ms)
      for (const [px, py, q] of poles(m)) {
        const dx = x - px,
          dy = y - py,
          k = q / (dx * dx + dy * dy + 45) ** 1.5;
        u += k * dx;
        v += k * dy;
      }
    return [u, v];
  }
  function unit(ms, x, y) {
    const [u, v] = field(ms, x, y),
      r = Math.hypot(u, v);
    return r > 1e-10 ? [u / r, v / r] : [0, 0];
  }
  function arm(ms, x, y, side) {
    const p = [[x, y]];
    for (let i = 0; i < 470; i++) {
      const [u, v] = unit(ms, x, y),
        [a, b] = unit(ms, x + side * 2 * u, y + side * 2 * v);
      if (!a && !b) break;
      x += 4 * side * a;
      y += 4 * side * b;
      if (x < 28 || x > 972 || y < 75 || y > 525) break;
      p.push([x, y]);
      if (
        ms.some((m) =>
          poles(m).some(([px, py]) => Math.hypot(px - x, py - y) < 8),
        )
      )
        break;
    }
    return p;
  }
  function trace(ms, x, y) {
    return [...arm(ms, x, y, -1).reverse().slice(0, -1), ...arm(ms, x, y, 1)];
  }
  return { poles, field, unit, trace };
})();
if (typeof module !== "undefined") module.exports = Model;
