"use strict";
const Model = (() => {
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  function nearest(c, inks) {
    let best = 0,
      dist = Infinity;
    inks.forEach((v, i) => {
      const d = v.reduce((s, n, j) => s + (n - c[j]) ** 2, 0);
      if (d < dist) {
        best = i;
        dist = d;
      }
    });
    return best;
  }
  function print(data, w, h, inks, method) {
    const work = Float32Array.from(data),
      out = new Uint8Array(w * h),
      error = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let k = (y * w + x) * 3,
          c = [work[k], work[k + 1], work[k + 2]];
        if (method === "ordered") {
          const n = (bayer[y % 4][x % 4] - 7.5) * 5;
          c = c.map((z) => z + n);
        }
        const pick = nearest(c, inks);
        out[y * w + x] = pick;
        const e = c.map((n, j) => n - inks[pick][j]);
        error[y * w + x] = e.reduce((a, b) => a + b) / 3;
        if (method === "diffuse")
          for (const [dx, dy, f] of [
            [1, 0, 7],
            [-1, 1, 3],
            [0, 1, 5],
            [1, 1, 1],
          ]) {
            const nx = x + dx,
              ny = y + dy;
            if (nx >= 0 && nx < w && ny < h)
              for (let j = 0; j < 3; j++)
                work[(ny * w + nx) * 3 + j] += (e[j] * f) / 16;
          }
      }
    return { out, error };
  }
  return { bayer, rgb, nearest, print };
})();
if (typeof module !== "undefined") module.exports = Model;
