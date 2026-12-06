const Model = (() => {
  const total = 2600,
    example = [32, 24, 26, 10, 3, 12, 28, 30, 38];
  function point(n) {
    return { x: 75 + (n % 8) * 85, y: 47 + Math.floor(n / 8) * 68 };
  }
  function length(pegs) {
    return pegs.slice(1).reduce((s, n, i) => {
      const a = point(pegs[i]),
        b = point(n);
      return s + Math.hypot(a.x - b.x, a.y - b.y);
    }, 0);
  }
  function append(pegs, n) {
    if (!Number.isInteger(n) || n < 0 || n > 47)
      return { error: "Choose a marked peg." };
    if (pegs.at(-1) === n)
      return { error: "Choose a different peg to add a span." };
    const next = [...pegs, n];
    if (next.length > 24 || length(next) > total)
      return { error: "The spool is full. Lift a bend to recover stock." };
    return { value: next };
  }
  function path(pegs, radius) {
    if (!pegs.length) return "";
    const pts = pegs.map(point);
    let d = "M" + pts[0].x + " " + pts[0].y;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i],
        a = pts[i - 1],
        b = pts[i + 1];
      if (!b) {
        d += "L" + p.x + " " + p.y;
        break;
      }
      const da = Math.hypot(p.x - a.x, p.y - a.y),
        db = Math.hypot(b.x - p.x, b.y - p.y),
        r = Math.min(radius, da * 0.42, db * 0.42);
      const x1 = p.x + ((a.x - p.x) * r) / da,
        y1 = p.y + ((a.y - p.y) * r) / da,
        x2 = p.x + ((b.x - p.x) * r) / db,
        y2 = p.y + ((b.y - p.y) * r) / db;
      d += "L" + x1 + " " + y1 + "Q" + p.x + " " + p.y + " " + x2 + " " + y2;
    }
    return d;
  }
  return { total, example, point, length, append, path };
})();
if (typeof module !== "undefined") module.exports = Model;
