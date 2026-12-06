const Marble = (() => {
  const colors = [
    [241, 229, 199],
    [188, 65, 41],
    [32, 61, 83],
    [224, 165, 68],
    [114, 161, 143],
  ];
  const width = 480,
    height = 336,
    limit = 60;
  const drop = (x, y, size, ink) => ({ tool: "drop", x, y, size, ink });
  function example() {
    const ops = [];
    for (const [x, y, scale] of [
      [45, 30, 1.3],
      [212, 48, 1.1],
      [410, 40, 1.35],
      [98, 185, 1.2],
      [301, 172, 1.3],
      [462, 241, 1.15],
      [183, 325, 1.4],
      [365, 345, 1],
    ]) {
      [2, 3, 1, 0, 4].forEach((ink, i) =>
        ops.push(drop(x, y, (57 - i * 7) * scale, ink)),
      );
    }
    ops.push(
      { tool: "rake", x: 200, y: 90, size: 40, angle: 0.16 },
      { tool: "curl", x: 294, y: 160, size: 56 },
      { tool: "rake", x: 180, y: 205, size: 21, angle: 1.55 },
    );
    return ops;
  }
  function prepare(ops) {
    return ops
      .slice()
      .reverse()
      .map((op) => ({
        ...op,
        c: Math.cos(op.angle || 0),
        s: Math.sin(op.angle || 0),
        square: op.size * op.size,
      }));
  }
  function sample(ops, x, y) {
    for (const op of ops) {
      const dx = x - op.x,
        dy = y - op.y,
        d = dx * dx + dy * dy;
      if (op.tool === "drop") {
        if (d <= op.square) return op.ink;
        const shrink = Math.sqrt(1 - op.square / d);
        x = op.x + dx * shrink;
        y = op.y + dy * shrink;
      } else if (op.tool === "curl") {
        if (d > op.square * 16) continue;
        const twist = -2.45 * Math.exp(-d / (op.square * 2)),
          c = Math.cos(twist),
          s = Math.sin(twist);
        x = op.x + c * dx - s * dy;
        y = op.y + s * dx + c * dy;
      } else {
        const across = -dx * op.s + dy * op.c,
          along = dx * op.c + dy * op.s;
        const shift =
          op.size *
          1.35 *
          Math.sin((across * Math.PI) / (op.size * 0.68)) *
          Math.exp((-along * along) / 135000);
        x -= op.c * shift;
        y -= op.s * shift;
      }
    }
    return 0;
  }
  function append(history, mark) {
    return history.length < limit ? [...history, mark] : history;
  }
  return {
    colors,
    width,
    height,
    limit,
    drop,
    example,
    prepare,
    sample,
    append,
  };
})();
if (typeof module !== "undefined") module.exports = Marble;
