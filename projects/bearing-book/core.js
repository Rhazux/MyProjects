const Model = (function () {
  function vector(a) {
    const r = (a * Math.PI) / 180;
    return [Math.sin(r), Math.cos(r)];
  }
  function fix(a, b) {
    const u = vector(a.deg),
      v = vector(b.deg),
      cross = (p, q) => p[0] * q[1] - p[1] * q[0],
      den = cross(u, v);
    if (Math.abs(den) < 1e-8) return { state: "parallel" };
    const d = [b.x - a.x, b.y - a.y],
      t = cross(d, v) / den,
      s = cross(d, u) / den;
    if (t < -1e-8 || s < -1e-8) return { state: "behind" };
    return { state: "fix", x: a.x + t * u[0], y: a.y + t * u[1] };
  }
  return { vector, fix };
})();
if (typeof module !== "undefined") module.exports = Model;
