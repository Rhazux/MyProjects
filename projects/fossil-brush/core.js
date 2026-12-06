const Model = (() => {
  const cols = 68,
    rows = 40,
    spots = [
      [0.24, 0.39, "Ammonoid"],
      [0.56, 0.63, "Fern frond"],
      [0.78, 0.3, "Trilobite"],
    ];
  const initial = () =>
    Array.from({ length: cols * rows }, (_, i) => {
      const x = (i % cols) / cols,
        y = Math.floor(i / cols) / rows;
      return spots.some(([a, b]) => Math.hypot((x - a) * 1.6, y - b) < 0.085)
        ? 0.35
        : 1;
    });
  function brush(c, x, y, r) {
    for (
      let j = Math.max(0, Math.floor((y - r) / 10));
      j < Math.min(rows, Math.ceil((y + r) / 10));
      j++
    )
      for (
        let i = Math.max(0, Math.floor((x - r) / 10));
        i < Math.min(cols, Math.ceil((x + r) / 10));
        i++
      ) {
        const d = Math.hypot(i * 10 + 5 - x, j * 10 + 5 - y);
        if (d < r)
          c[j * cols + i] = Math.max(0, c[j * cols + i] - 0.48 * (1 - d / r));
      }
  }
  function exposed(c, k) {
    const [x, y] = spots[k];
    let sum = 0,
      n = 0;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++)
        if (
          Math.hypot((i + 0.5 - x * cols) / 9, (j + 0.5 - y * rows) / 8) < 1
        ) {
          sum += 1 - c[j * cols + i];
          n++;
        }
    return sum / n;
  }
  return { cols, rows, spots, initial, brush, exposed };
})();
if (typeof module !== "undefined") module.exports = Model;
