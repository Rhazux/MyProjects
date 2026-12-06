"use strict";
const Model = (() => {
  function corners(a, b, angle, width) {
    const t = (angle * Math.PI) / 180,
      dx = (Math.cos(t) * width) / 2,
      dy = (Math.sin(t) * width) / 2;
    return [
      [a[0] - dx, a[1] - dy],
      [a[0] + dx, a[1] + dy],
      [b[0] + dx, b[1] + dy],
      [b[0] - dx, b[1] - dy],
    ];
  }
  function sample(s, p) {
    if (
      s.length >= 1200 ||
      (s.length && Math.hypot(s.at(-1)[0] - p[0], s.at(-1)[1] - p[1]) < 1.6)
    )
      return s;
    s.push(p);
    return s;
  }
  function oval(x, y) {
    return Array.from({ length: 65 }, (_, i) => {
      const a = (i * Math.PI) / 32;
      return [x + 40 * Math.cos(a) + 14 * Math.sin(a), y + 53 * Math.sin(a)];
    });
  }
  return { corners, sample, oval };
})();
if (typeof module !== "undefined") module.exports = Model;
