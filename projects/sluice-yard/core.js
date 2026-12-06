const Model = (function () {
  const W = 80,
    H = 45,
    dirs = [
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 0],
    ];
  function basin() {
    const a = new Uint8Array(W * H);
    for (let y = 5; y < 21; y++) for (let x = 3; x < 29; x++) a[y * W + x] = 1;
    for (let x = 0; x < 34; x++) a[24 * W + x] = 3;
    for (let y = 15; y < 25; y++) a[y * W + 33] = 3;
    for (let x = 45; x < W; x++) a[31 * W + x] = 3;
    for (let y = 30; y < 43; y++)
      for (let x = 4; x < 4 + (y - 29) * 2; x++) a[y * W + x] = 2;
    for (let y = 39; y < H; y++) for (let x = 36; x < 70; x++) a[y * W + x] = 1;
    return a;
  }
  function step(input, dir, tick, w = W, h = H) {
    const a = input.slice(),
      moved = new Uint8Array(a.length),
      [dx, dy] = dirs[dir];
    const at = (x, y) => (x >= 0 && x < w && y >= 0 && y < h ? y * w + x : -1);
    for (let row = 0; row < h; row++)
      for (let col = 0; col < w; col++) {
        const y =
            dy > 0 ? h - 1 - row : dy < 0 ? row : tick % 2 ? h - 1 - row : row,
          x =
            dx > 0 ? w - 1 - col : dx < 0 ? col : tick % 2 ? w - 1 - col : col;
        const i = at(x, y),
          v = a[i];
        if ((v !== 1 && v !== 2) || moved[i]) continue;
        const s = (x * 17 + y * 23 + tick) % 2 ? 1 : -1;
        const positions = [
          [dx, dy],
          [dx + dy * s, dy - dx * s],
          [dx - dy * s, dy + dx * s],
        ];
        if (v === 1) positions.push([dy * s, -dx * s], [-dy * s, dx * s]);
        for (const [sx, sy] of positions) {
          const j = at(x + sx, y + sy);
          if (j < 0 || (a[j] !== 0 && moved[j])) continue;
          if (a[j] === 0 || (v === 2 && a[j] === 1)) {
            a[i] = a[j];
            a[j] = v;
            moved[i] = a[i] !== 0 ? 1 : 0;
            moved[j] = 1;
            break;
          }
        }
      }
    return a;
  }
  function brush(a, x, y, r, v) {
    for (let j = Math.max(0, y - r); j <= Math.min(H - 1, y + r); j++)
      for (let i = Math.max(0, x - r); i <= Math.min(W - 1, x + r); i++)
        if ((i - x) ** 2 + (j - y) ** 2 <= r * r) a[j * W + i] = v;
  }
  function unpack(text) {
    const d = JSON.parse(text);
    if (
      !d ||
      d.version !== 1 ||
      d.width !== W ||
      d.height !== H ||
      !Number.isInteger(d.gravity) ||
      d.gravity < 0 ||
      d.gravity > 3 ||
      !Number.isSafeInteger(d.tick) ||
      d.tick < 0 ||
      d.tick > 1000000000 ||
      !Array.isArray(d.cells) ||
      d.cells.length !== W * H ||
      d.cells.some((n) => !Number.isInteger(n) || n < 0 || n > 3)
    )
      throw Error("Choose a valid Sluice Yard tank file.");
    return {
      cells: Uint8Array.from(d.cells),
      gravity: d.gravity,
      tick: d.tick,
    };
  }
  return { W, H, basin, step, brush, unpack };
})();
if (typeof module !== "undefined") module.exports = Model;
