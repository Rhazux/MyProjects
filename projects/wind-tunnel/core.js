const shapes = {
  Airfoil: [
    [190, 178],
    [206, 158],
    [242, 149],
    [288, 148],
    [354, 160],
    [451, 177],
    [370, 182],
    [284, 188],
    [222, 188],
  ],
  Lens: [
    [240, 175],
    [252, 148],
    [280, 131],
    [324, 125],
    [365, 133],
    [394, 150],
    [405, 175],
    [390, 194],
    [353, 210],
    [314, 215],
    [275, 205],
    [251, 193],
  ],
  "Bluff block": [
    [257, 134],
    [362, 134],
    [362, 215],
    [257, 215],
  ],
};
const cols = 81,
  rows = 45,
  spacing = 8;
function inside(p, polygon) {
  let yes = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [x, y] = polygon[i],
      [u, v] = polygon[j];
    if (y > p[1] !== v > p[1] && p[0] < ((u - x) * (p[1] - y)) / (v - y) + x)
      yes = !yes;
  }
  return yes;
}
function area(poly) {
  return (
    Math.abs(
      poly.reduce((sum, p, i) => {
        const q = poly[(i + 1) % poly.length];
        return sum + p[0] * q[1] - p[1] * q[0];
      }, 0),
    ) / 2
  );
}
function validate(poly) {
  if (
    poly.length < 3 ||
    poly.length > 120 ||
    !poly.every(
      (p) =>
        p.length === 2 &&
        p.every(Number.isFinite) &&
        p[0] >= 45 &&
        p[0] <= 590 &&
        p[1] >= 25 &&
        p[1] <= 325,
    ) ||
    area(poly) < 260
  )
    return false;
  function cross(a, b, c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  }
  for (let i = 0; i < poly.length; i++)
    for (let j = i + 2; j < poly.length; j++) {
      if (i === 0 && j === poly.length - 1) continue;
      const a = poly[i],
        b = poly[(i + 1) % poly.length],
        c = poly[j],
        d = poly[(j + 1) % poly.length];
      if (
        cross(a, b, c) * cross(a, b, d) < 0 &&
        cross(c, d, a) * cross(c, d, b) < 0
      )
        return false;
    }
  return true;
}
function rotate(poly, angle) {
  const center = poly.reduce(
    (s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length],
    [0, 0],
  );
  const a = (angle * Math.PI) / 180;
  return poly.map(([x, y]) => [
    center[0] + (x - center[0]) * Math.cos(a) - (y - center[1]) * Math.sin(a),
    center[1] + (x - center[0]) * Math.sin(a) + (y - center[1]) * Math.cos(a),
  ]);
}
function solve(poly) {
  const psi = new Float64Array(cols * rows),
    solid = new Uint8Array(cols * rows);
  const ys = poly.map((p) => p[1]),
    level = (Math.min(...ys) + Math.max(...ys)) / 2;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      solid[i] = inside([x * spacing, y * spacing], poly) ? 1 : 0;
      psi[i] = solid[i] ? level : y * spacing;
    }
  for (let pass = 0; pass < 140; pass++)
    for (let y = 1; y < rows - 1; y++)
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        if (solid[i]) continue;
        const mean =
          (psi[i - 1] + psi[i + 1] + psi[i - cols] + psi[i + cols]) / 4;
        psi[i] += 1.62 * (mean - psi[i]);
      }
  return { psi, poly };
}
function velocity(field, x, y) {
  const ix = Math.max(0, Math.min(cols - 2, Math.floor(x / spacing))),
    iy = Math.max(0, Math.min(rows - 2, Math.floor(y / spacing)));
  const fx = x / spacing - ix,
    fy = y / spacing - iy,
    i = iy * cols + ix,
    p = field.psi;
  return [
    ((1 - fx) * (p[i + cols] - p[i]) + fx * (p[i + cols + 1] - p[i + 1])) /
      spacing,
    -((1 - fy) * (p[i + 1] - p[i]) + fy * (p[i + cols + 1] - p[i + cols])) /
      spacing,
  ];
}
function trace(field, x, y) {
  const points = [];
  for (let i = 0; i < 360; i++) {
    if (x < 0 || x > 640 || y < 0 || y > 352 || inside([x, y], field.poly))
      break;
    const [u, v] = velocity(field, x, y),
      speed = Math.hypot(u, v);
    points.push([x, y, speed]);
    if (speed < 0.035) break;
    const [mu, mv] = velocity(
        field,
        x + (1.6 * u) / speed,
        y + (1.6 * v) / speed,
      ),
      mid = Math.hypot(mu, mv) || 1;
    x += (3.2 * mu) / mid;
    y += (3.2 * mv) / mid;
  }
  return points;
}
const workshop = {
  shapes,
  inside,
  area,
  validate,
  rotate,
  solve,
  trace,
  velocity,
};
if (typeof module !== "undefined" && module.exports) module.exports = workshop;
