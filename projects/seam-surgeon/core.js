const Carve = (() => {
  function energy(img) {
    const { w, h, data, mask } = img,
      out = new Float64Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x,
          left = y * w + Math.max(0, x - 1),
          right = y * w + Math.min(w - 1, x + 1),
          up = Math.max(0, y - 1) * w + x,
          down = Math.min(h - 1, y + 1) * w + x;
        let sum = 0;
        for (let c = 0; c < 3; c++)
          sum +=
            Math.abs(data[4 * left + c] - data[4 * right + c]) +
            Math.abs(data[4 * up + c] - data[4 * down + c]);
        out[i] = sum + 10000 * mask[i];
      }
    return out;
  }
  function seam(img, cost = energy(img)) {
    const { w, h } = img,
      tot = cost.slice(),
      back = new Int8Array(w * h);
    for (let y = 1; y < h; y++)
      for (let x = 0; x < w; x++) {
        let best = x;
        for (let n = Math.max(0, x - 1); n <= Math.min(w - 1, x + 1); n++) {
          if (tot[(y - 1) * w + n] < tot[(y - 1) * w + best]) best = n;
        }
        const i = y * w + x;
        tot[i] += tot[(y - 1) * w + best];
        back[i] = best - x;
      }
    let x = 0;
    for (let n = 1; n < w; n++)
      if (tot[(h - 1) * w + n] < tot[(h - 1) * w + x]) x = n;
    const path = new Int16Array(h);
    for (let y = h - 1; y >= 0; y--) {
      path[y] = x;
      x += back[y * w + x];
    }
    return path;
  }
  function cut(img, path) {
    const { w, h } = img;
    if (w <= 1) return img;
    const data = new Uint8ClampedArray((w - 1) * h * 4),
      mask = new Int8Array((w - 1) * h);
    for (let y = 0; y < h; y++) {
      const src = y * w,
        dst = y * (w - 1),
        n = path[y];
      data.set(img.data.subarray(4 * src, 4 * (src + n)), 4 * dst);
      data.set(
        img.data.subarray(4 * (src + n + 1), 4 * (src + w)),
        4 * (dst + n),
      );
      mask.set(img.mask.subarray(src, src + n), dst);
      mask.set(img.mask.subarray(src + n + 1, src + w), dst + n);
    }
    return { w: w - 1, h, data, mask };
  }
  return { energy, seam, cut };
})();
if (typeof module !== "undefined") module.exports = Carve;
