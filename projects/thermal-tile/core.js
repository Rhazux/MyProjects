const Model = (() => {
  const W = 24,
    H = 14;
  function key(a, b) {
    return a < b ? a + "-" + b : b + "-" + a;
  }
  function advance(a, w, h, seams, k) {
    const b = a.slice(),
      gain = Math.max(0, Math.min(0.24, k));
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        for (const j of [x + 1 < w ? i + 1 : -1, y + 1 < h ? i + w : -1])
          if (j >= 0 && !seams.has(key(i, j))) {
            const flow = (a[i] - a[j]) * gain;
            b[i] -= flow;
            b[j] += flow;
          }
      }
    return b;
  }
  function color(v) {
    const ramp = [
      [35, 52, 79],
      [63, 93, 119],
      [102, 138, 143],
      [184, 173, 128],
      [230, 144, 82],
      [208, 81, 70],
      [251, 215, 132],
    ];
    const q = Math.min(6, Math.max(0, Math.sqrt(Math.max(0, v) / 120) * 6)),
      i = Math.min(5, Math.floor(q));
    return (
      "rgb(" +
      ramp[i]
        .map((c, k) => Math.round(c + (ramp[i + 1][k] - c) * (q - i)))
        .join(",") +
      ")"
    );
  }
  return { W, H, key, advance, color };
})();
if (typeof module !== "undefined") module.exports = Model;
