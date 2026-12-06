const Model = (() => {
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0],
    sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const unit = (v) => {
    const n = Math.hypot(...v);
    return [v[0] / n, v[1] / n];
  };
  function triangle(p) {
    return [0, 1, 2].map((i) => {
      const a = ((p.rot - 90 + 120 * i) * Math.PI) / 180;
      return [p.x + 60 * Math.cos(a), p.y + 60 * Math.sin(a)];
    });
  }
  function intersect(origin, d, a, b) {
    const edge = sub(b, a),
      den = cross(d, edge);
    if (Math.abs(den) < 1e-8) return null;
    const offset = sub(a, origin),
      t = cross(offset, edge) / den,
      u = cross(offset, d) / den;
    return t > 0.035 && u >= -0.00001 && u <= 1.00001 ? t : null;
  }
  function snell(dir, edge, ratio) {
    let norm = unit([-edge[1], edge[0]]);
    let cosine = -(norm[0] * dir[0] + norm[1] * dir[1]);
    if (cosine < 0) {
      norm = norm.map((n) => -n);
      cosine = -cosine;
    }
    const k = 1 - ratio * ratio * (1 - cosine * cosine),
      reflect = k < 0,
      nd = reflect
        ? dir.map((v, i) => v + 2 * cosine * norm[i])
        : dir.map(
            (v, i) => ratio * v + (ratio * cosine - Math.sqrt(k)) * norm[i],
          );
    return { dir: unit(nd), reflect };
  }
  function trace(prisms, angle, index) {
    let p = [23, 218],
      d = [
        Math.cos((angle * Math.PI) / 180),
        Math.sin((angle * Math.PI) / 180),
      ],
      inside = null;
    const path = [p.slice()],
      polys = prisms.map(triangle),
      bounds = [
        [5, 18],
        [706, 18],
        [706, 392],
        [5, 392],
      ],
      events = [];
    for (let step = 0; step < 18; step++) {
      let hit = Infinity,
        wall = null,
        obj = -1;
      for (const [which, polygon] of [...polys, bounds].entries())
        for (let j = 0; j < polygon.length; j++) {
          const a = polygon[j],
            b = polygon[(j + 1) % polygon.length],
            dist = intersect(p, d, a, b);
          if (dist !== null && dist < hit) {
            hit = dist;
            wall = sub(b, a);
            obj = which;
          }
        }
      if (!wall) break;
      p = [p[0] + d[0] * hit, p[1] + d[1] * hit];
      path.push(p.slice());
      if (obj === polys.length) break;
      const leaving = inside === obj,
        result = snell(d, wall, leaving ? index : 1 / index);
      d = result.dir;
      events.push(result.reflect ? "reflection" : leaving ? "exit" : "entry");
      if (!result.reflect) inside = leaving ? null : obj;
    }
    return { path, events };
  }
  function sample(path, t) {
    const lens = path.slice(1).map((p, i) => Math.hypot(...sub(p, path[i]))),
      target = lens.reduce((s, n) => s + n, 0) * t;
    let rest = target;
    for (let i = 0; i < lens.length; i++) {
      if (rest <= lens[i] || i === lens.length - 1) {
        const f = Math.min(1, rest / lens[i]);
        return [
          path[i][0] + (path[i + 1][0] - path[i][0]) * f,
          path[i][1] + (path[i + 1][1] - path[i][1]) * f,
        ];
      }
      rest -= lens[i];
    }
    return path[0];
  }
  return { triangle, trace, sample, snell };
})();
if (typeof module !== "undefined") module.exports = Model;
