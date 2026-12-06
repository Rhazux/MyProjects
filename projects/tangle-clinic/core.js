const center = { x: 248, y: 225 },
  radius = 176;
function pattern(n, open = false) {
  const ring = Array.from({ length: n }, (_, i) => ({
    x: center.x + radius * 0.85 * Math.cos((i * 2 * Math.PI) / n - Math.PI / 2),
    y: center.y + radius * 0.85 * Math.sin((i * 2 * Math.PI) / n - Math.PI / 2),
  }));
  const order = Array.from({ length: n }, (_, i) => i);
  if (!open) {
    [order[1], order[2]] = [order[2], order[1]];
  }
  return {
    points: [{ ...center }, ...order.map((i) => ({ ...ring[i] }))],
    edges: ring.flatMap((_, i) => [
      [i + 1, 1 + ((i + 1) % n)],
      [0, i + 1],
    ]),
  };
}
function intersection(a, b, c, d) {
  const ux = b.x - a.x,
    uy = b.y - a.y,
    vx = d.x - c.x,
    vy = d.y - c.y,
    det = ux * vy - uy * vx;
  if (Math.abs(det) < 1e-8) return null;
  const t = ((c.x - a.x) * vy - (c.y - a.y) * vx) / det,
    u = ((c.x - a.x) * uy - (c.y - a.y) * ux) / det;
  return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6
    ? { x: a.x + t * ux, y: a.y + t * uy }
    : null;
}
function crossings(g) {
  const list = [];
  g.edges.forEach(([a, b], i) => {
    g.edges.slice(i + 1).forEach(([c, d], j) => {
      if ([a, b].includes(c) || [a, b].includes(d)) return;
      const p = intersection(
        g.points[a],
        g.points[b],
        g.points[c],
        g.points[d],
      );
      if (p) list.push({ ...p, i, j: i + j + 1 });
    });
  });
  return list;
}
function obstructions(g) {
  const hazards = [];
  g.points.forEach((p, i) => {
    for (let j = 0; j < i; j++)
      if (Math.hypot(p.x - g.points[j].x, p.y - g.points[j].y) < 22)
        hazards.push({ x: p.x, y: p.y });
    for (const [a, b] of g.edges) {
      if (i === a || i === b) continue;
      const u = g.points[a],
        v = g.points[b],
        dx = v.x - u.x,
        dy = v.y - u.y,
        den = dx * dx + dy * dy;
      if (!den) continue;
      const t = ((p.x - u.x) * dx + (p.y - u.y) * dy) / den;
      if (
        t > 0 &&
        t < 1 &&
        Math.hypot(p.x - u.x - t * dx, p.y - u.y - t * dy) < 9
      ) {
        hazards.push({ x: p.x, y: p.y });
        break;
      }
    }
  });
  return hazards;
}
function move(g, k, x, y) {
  const dx = x - center.x,
    dy = y - center.y,
    scale = Math.min(1, radius / (Math.hypot(dx, dy) || 1));
  g.points[k] = { x: center.x + dx * scale, y: center.y + dy * scale };
}

const Model = { pattern, crossings, intersection, move, obstructions };
if (typeof module !== "undefined") module.exports = Model;
