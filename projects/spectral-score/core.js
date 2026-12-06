"use strict";
const Model = (() => {
  const cols = 24,
    rows = 18;
  const empty = () => Array.from({ length: cols }, () => Array(rows).fill(0));
  function paint(score, a, b, level) {
    const n = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + ((b[0] - a[0]) * i) / n),
        y = Math.round(a[1] + ((b[1] - a[1]) * i) / n);
      if (x >= 0 && x < cols && y >= 0 && y < rows)
        score[x][y] = Math.min(1, Math.max(0, level));
    }
  }
  const freq = (row) => 220 * 2 ** ((rows - 1 - row) / 12);
  function samples(score, ms, voice, rate = 16000) {
    const n = Math.round((rate * ms) / 1000),
      out = new Float32Array(n * cols);
    for (let x = 0; x < cols; x++) {
      const bands = score[x].map((v, i) => [v, freq(i)]).filter(([v]) => v > 0);
      if (!bands.length) continue;
      for (let i = 0; i < n; i++) {
        const t = i / rate,
          envelope = Math.min(
            1,
            i / (0.008 * rate),
            (n - 1 - i) / (0.012 * rate),
          );
        let sum = 0;
        for (const [v, f] of bands) {
          const phase = 2 * Math.PI * f * t;
          sum +=
            v *
            (Math.sin(phase) +
              (voice === "reed"
                ? 0.24 * Math.sin(phase * 2) + 0.12 * Math.sin(phase * 3)
                : 0));
        }
        out[x * n + i] = (envelope * 0.63 * sum) / bands.length;
      }
    }
    return out;
  }
  return { rows, cols, empty, paint, freq, samples };
})();
if (typeof module !== "undefined") module.exports = Model;
