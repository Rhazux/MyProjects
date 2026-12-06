const Model = (() => {
  const rad = (n) => (n * Math.PI) / 180;
  function intensity(layers, analyzer, lambda) {
    let xr = 1,
      xi = 0,
      yr = 0,
      yi = 0;
    for (const film of layers) {
      const a = rad(film.angle),
        c = Math.cos(a),
        s = Math.sin(a),
        phase = (2 * Math.PI * film.thick) / lambda,
        co = Math.cos(phase),
        si = Math.sin(phase);
      const ur = c * xr + s * yr,
        ui = c * xi + s * yi,
        wr = -s * xr + c * yr,
        wi = -s * xi + c * yi,
        vr = wr * co - wi * si,
        vi = wr * si + wi * co;
      xr = c * ur - s * vr;
      xi = c * ui - s * vi;
      yr = s * ur + c * vr;
      yi = s * ui + c * vi;
    }
    const a = rad(analyzer),
      re = xr * Math.cos(a) + yr * Math.sin(a),
      im = xi * Math.cos(a) + yi * Math.sin(a);
    return Math.max(0, Math.min(1, re * re + im * im));
  }
  function rgb(ls, a) {
    return [635, 535, 455].map((nm, i) =>
      Math.round(
        [17, 23, 36][i] + [228, 214, 178][i] * intensity(ls, a, nm) ** 0.48,
      ),
    );
  }
  function inside(f, x, y) {
    const a = rad(f.rotation),
      dx = x - f.x,
      dy = y - f.y,
      u = dx * Math.cos(a) + dy * Math.sin(a),
      v = -dx * Math.sin(a) + dy * Math.cos(a);
    if (f.shape === "diamond") return Math.abs(u) / 95 + Math.abs(v) / 62 <= 1;
    if (f.shape === "ribbon")
      return Math.abs(u) < 125 && Math.abs(v - 14 * Math.sin(u / 45)) < 24;
    return (u / 106) ** 2 + (v / 42) ** 2 < 1;
  }
  return { intensity, rgb, inside };
})();
if (typeof module !== "undefined") module.exports = Model;
