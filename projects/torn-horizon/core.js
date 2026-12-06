"use strict";
const Model = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function profile(points, seed = 1) {
    if (!points.length) return [];
    const ordered = points.slice().sort((a, b) => a[0] - b[0]);
    const a = [];
    let j = 0;
    for (let x = 0; x <= 720; x += 4) {
      while (j + 1 < ordered.length && ordered[j + 1][0] <= x) j++;
      const p = ordered[j],
        q = ordered[Math.min(j + 1, ordered.length - 1)];
      const t = clamp((x - p[0]) / (q[0] - p[0] || 1), 0, 1);
      const rough =
        2.3 * Math.sin(x * 3.794 + seed) + 1.2 * Math.sin(x * 0.81 + seed * 3);
      a.push([x, clamp(p[1] + (q[1] - p[1]) * t + rough, 4, 345)]);
    }
    return a;
  }
  function add(stack, sheet) {
    return stack.length >= 12 ? stack : [...stack, sheet];
  }
  function forward(stack, i) {
    return i >= 0 && i < stack.length
      ? [...stack.slice(0, i), ...stack.slice(i + 1), stack[i]]
      : stack;
  }
  return { profile, forward, add };
})();
if (typeof module !== "undefined") module.exports = Model;
