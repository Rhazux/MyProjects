const Model = (() => {
  const W = 120,
    H = 112;
  function seam(i, span) {
    return [
      [0, 0],
      [0.18 * span, 2 + ((i * 3) % 4)],
      [0.33 * span, -3 - (i % 3)],
      [0.51 * span, 4 + (i % 2)],
      [0.72 * span, -2 - ((i * 2) % 3)],
      [0.85 * span, 2],
      [span, 0],
    ];
  }
  function outline(index) {
    const col = index % 3,
      row = Math.floor(index / 3),
      poly = [];
    const edge = (start, id, border, vertical, reverse) => {
      const span = vertical ? H : W;
      let points = border
        ? [
            [0, 0],
            [span, 0],
          ]
        : seam(id, span);
      points = points.map(([d, v]) =>
        vertical ? [start[0] + v, start[1] + d] : [start[0] + d, start[1] + v],
      );
      if (reverse) points.reverse();
      poly.push(...points.slice(poly.length ? 1 : 0));
    };
    edge([0, 0], row * 3 + col, row === 0, false, false);
    edge([W, 0], 20 + row * 4 + col + 1, col === 2, true, false);
    edge([0, H], (row + 1) * 3 + col, row === 1, false, true);
    edge([0, 0], 20 + row * 4 + col, col === 0, true, true);
    return "M" + poly.map((p) => p.join(" ")).join(" L") + "Z";
  }
  function deal(seed) {
    let n = seed;
    const next = () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296,
      order = [0, 1, 2, 3, 4, 5];
    for (let i = 5; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order.map((tile, slot) => ({
      tile,
      slot,
      rotation: Math.floor(next() * 4),
      fixed: false,
    }));
  }
  function fits(piece, bay) {
    return piece.tile === bay && piece.rotation % 4 === 0;
  }
  return { W, H, outline, deal, fits };
})();
if (typeof module !== "undefined") module.exports = Model;
