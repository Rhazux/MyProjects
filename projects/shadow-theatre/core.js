const Shadow = (() => {
  const rigs = {
    armL: { x: 375, y: 218, a: 62, b: 52, sign: 1 },
    armR: { x: 423, y: 218, a: 62, b: 52, sign: -1 },
    legL: { x: 384, y: 285, a: 52, b: 47, sign: 1 },
    legR: { x: 414, y: 285, a: 52, b: 47, sign: -1 },
  };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
    rad = (n) => (n * Math.PI) / 180,
    deg = (n) => (n * 180) / Math.PI;
  const poses = [
    {
      armL: [42, 55],
      armR: [-42, -55],
      legL: [14, 8],
      legR: [-13, -8],
      ear: -8,
    },
    {
      armL: [96, 69],
      armR: [-108, -40],
      legL: [34, 28],
      legR: [6, -31],
      ear: 20,
    },
    {
      armL: [75, 18],
      armR: [-65, -91],
      legL: [-15, 44],
      legR: [-28, -17],
      ear: -24,
    },
  ];
  function joints(id, angles) {
    const r = rigs[id],
      [a, b] = angles.map(rad);
    const mid = { x: r.x - Math.sin(a) * r.a, y: r.y + Math.cos(a) * r.a };
    return [
      { x: r.x, y: r.y },
      mid,
      { x: mid.x - Math.sin(a + b) * r.b, y: mid.y + Math.cos(a + b) * r.b },
    ];
  }
  function solve(id, target, sign) {
    const r = rigs[id],
      dx = target.x - r.x,
      dy = target.y - r.y,
      d = clamp(
        Math.hypot(dx, dy),
        Math.abs(r.a - r.b) + 0.02,
        r.a + r.b - 0.02,
      );
    const bend =
      (sign || r.sign) *
      Math.acos(
        clamp((d * d - r.a * r.a - r.b * r.b) / (2 * r.a * r.b), -1, 1),
      );
    const first =
      Math.atan2(-dx, dy) -
      Math.atan2(r.b * Math.sin(bend), r.a + r.b * Math.cos(bend));
    const wrapped = ((deg(first) + 540) % 360) - 180;
    return [
      Math.round(clamp(wrapped, -165, 165)),
      Math.round(clamp(deg(bend), -145, 145)),
    ];
  }
  function sample(frames, pos) {
    const i = Math.floor(pos) % frames.length,
      f = pos - Math.floor(pos),
      s = f * f * (3 - 2 * f),
      a = frames[i],
      b = frames[(i + 1) % frames.length],
      p = {};
    for (const id of Object.keys(rigs))
      p[id] = a[id].map((x, j) => x + (b[id][j] - x) * s);
    p.ear = a.ear + (b.ear - a.ear) * s;
    return p;
  }
  return { rigs, poses, joints, solve, sample };
})();
if (typeof module !== "undefined") module.exports = Shadow;
