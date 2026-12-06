const Stitch = (() => {
  const count = 32,
    spool = 4600,
    scale = 0.65;
  function pins(shape) {
    return Array.from({ length: count }, (_, i) => {
      const a = (i * Math.PI * 2) / count;
      if (shape === "heart")
        return {
          x: 320 + 175 * Math.sin(a) ** 3,
          y:
            228 -
            10 *
              (13 * Math.cos(a) -
                5 * Math.cos(2 * a) -
                2 * Math.cos(3 * a) -
                Math.cos(4 * a)),
        };
      return {
        x: 320 + (shape === "ellipse" ? 218 : 174) * Math.sin(a),
        y: 238 - (shape === "ellipse" ? 133 : 174) * Math.cos(a),
      };
    });
  }
  function length(pins, a, b) {
    return Math.hypot(pins[a].x - pins[b].x, pins[a].y - pins[b].y) * scale;
  }
  function used(board, path) {
    return path
      .slice(1)
      .reduce((s, p, i) => s + length(board, path[i].pin, p.pin), 0);
  }
  function wind(board, path, pin, color) {
    const last = path[path.length - 1];
    if (!Number.isInteger(pin) || pin < 0 || pin >= count)
      return { path, error: "That pin is outside the board." };
    if (last && last.pin === pin)
      return { path, error: "The loose end is already on this pin." };
    if (
      last &&
      used(board, path) + length(board, last.pin, pin) > spool + 0.000001
    )
      return {
        path,
        error:
          "The thread would run out before that pin. Unpick a stitch or choose a nearer pin.",
      };
    return { path: [...path, { pin, color }] };
  }
  function example(board) {
    let path = [];
    for (let i = 0; i < 20; i++) {
      const result = wind(
        board,
        path,
        (i * 11) % count,
        ["#ed6f72", "#84c9c4", "#f0a450"][Math.floor(i / 7) % 3],
      );
      path = result.path;
    }
    return path;
  }
  return { count, spool, pins, length, used, wind, example };
})();
if (typeof module !== "undefined") module.exports = Stitch;
