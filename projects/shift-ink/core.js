const Model = (function () {
  const size = 16,
    colors = ["", "#f7df9d", "#ee8d7b", "#bd9fd4", "#87c7bc"];
  function moth(frame) {
    const a = Array(256).fill(0);
    const shapes = [
      [
        [2, 4, 4],
        [3, 5, 4],
        [3, 6, 5],
        [4, 7, 4],
        [5, 8, 3],
      ],
      [
        [1, 6, 5],
        [2, 7, 5],
        [3, 8, 5],
        [5, 9, 3],
      ],
      [
        [2, 8, 5],
        [3, 9, 5],
        [4, 10, 4],
        [5, 11, 3],
      ],
      [
        [2, 6, 4],
        [2, 7, 5],
        [4, 8, 4],
        [5, 9, 3],
      ],
    ];
    for (const [x, y, w] of shapes[frame])
      for (let n = 0; n < w; n++) {
        const ink = n === 0 ? 3 : n === w - 1 ? 1 : 2;
        a[y * 16 + x + n] = a[y * 16 + 15 - x - n] = ink;
      }
    for (let y = 5; y < 12; y++)
      a[y * 16 + 7] = a[y * 16 + 8] = y === 10 ? 4 : 1;
    for (const x of [5, 10]) a[3 * 16 + x] = 1;
    for (const x of [6, 9]) a[4 * 16 + x] = 1;
    for (const [x, y] of [
      [4, 6],
      [5, 7],
      [3, 7],
    ]) {
      const yy = y + [0, 1, 3, 1][frame];
      if (a[yy * 16 + x] && x < 7) {
        a[yy * 16 + x] = a[yy * 16 + 15 - x] = x === 4 ? 4 : 1;
      }
    }
    return a;
  }
  function strip(frames) {
    return Array.from({ length: size }, (_, y) =>
      frames.flatMap((f) => f.slice(y * size, (y + 1) * size)),
    ).flat();
  }
  function unpack(text) {
    const d = JSON.parse(text);
    if (
      !d ||
      d.version !== 1 ||
      !Array.isArray(d.colors) ||
      d.colors.length < 2 ||
      d.colors.length > 17 ||
      d.colors[0] !== "" ||
      d.colors
        .slice(1)
        .some((c) => typeof c !== "string" || !/^#[0-9a-f]{6}$/i.test(c)) ||
      !Array.isArray(d.frames) ||
      !d.frames.length ||
      d.frames.length > 12 ||
      d.frames.some(
        (f) =>
          !Array.isArray(f) ||
          f.length !== 256 ||
          f.some((i) => !Number.isInteger(i) || i < 0 || i >= d.colors.length),
      ) ||
      !Number.isInteger(d.fps) ||
      d.fps < 2 ||
      d.fps > 16
    )
      throw Error("Invalid Shift Ink sprite project.");
    return d;
  }
  return { size, colors, moth, strip, unpack };
})();
if (typeof module !== "undefined") module.exports = Model;
