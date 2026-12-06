const Model = (() => {
  function modes(p, depth, node) {
    const a = Math.max(0.01, Math.min(0.99, p));
    return Array.from({ length: 18 }, (_, i) => {
      const n = i + 1;
      if (node && n % node) return 0;
      const k =
        (2 * depth * Math.sin(n * Math.PI * a)) /
        (Math.PI ** 2 * n * n * a * (1 - a));
      return Math.abs(k) < 1e-10 ? 0 : k;
    });
  }
  function displace(x, t, m, slow = 2.1, age = t) {
    return m.reduce(
      (s, a, i) =>
        s +
        a *
          Math.sin((i + 1) * Math.PI * x) *
          Math.cos(2 * Math.PI * slow * (i + 1) * t) *
          Math.exp(-age * (0.65 + 0.08 * i)),
      0,
    );
  }
  function samples(m, pitch, rate = 22050) {
    const values = new Float32Array(Math.round(rate * 2.7));
    for (let i = 0; i < values.length; i++) {
      const t = i / rate;
      let sum = 0;
      for (let j = 0; j < m.length; j++)
        if (m[j])
          sum +=
            m[j] *
            Math.sin(2 * Math.PI * pitch * (j + 1) * t) *
            Math.exp(-t * (1.3 + 0.16 * j));
      values[i] = Math.max(
        -1,
        Math.min(1, 0.7 * sum * Math.min(1, t / 0.005, (2.7 - t) / 0.03)),
      );
    }
    return values;
  }
  function wav(values, rate = 22050) {
    const a = new Uint8Array(44 + values.length * 2),
      v = new DataView(a.buffer);
    const tag = (i, s) =>
      [...s].forEach((c, j) => (a[i + j] = c.charCodeAt(0)));
    tag(0, "RIFF");
    v.setUint32(4, a.length - 8, true);
    tag(8, "WAVE");
    tag(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    tag(36, "data");
    v.setUint32(40, a.length - 44, true);
    values.forEach((s, i) =>
      v.setInt16(44 + 2 * i, Math.round(s * 32767), true),
    );
    return a;
  }
  return { modes, displace, samples, wav };
})();
if (typeof module !== "undefined") module.exports = Model;
