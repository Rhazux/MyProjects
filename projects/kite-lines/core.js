const Model = (() => {
  const clamp = (v, l, h) => Math.max(l, Math.min(h, v));
  function initial() {
    return { x: 348, y: 218, vx: 3, vy: -32, heading: -1.38, t: 0 };
  }
  function advance(p, dt, steer, mode) {
    const strength = { sea: 1, gust: 2, calm: 0.45 }[mode],
      t = p.t + dt;
    const wx =
        strength *
        (Math.sin(t * 1.6 + p.y * 0.009) * 12 + Math.sin(t * 0.58) * 7),
      wy = strength * Math.cos(t * 1.25 + p.x * 0.007) * 6;
    const heading = p.heading + dt * (steer * 2.7 + 0.13 * Math.sin(t * 0.7));
    let vx = p.vx + dt * (Math.cos(heading) * 82 + wx - p.vx) * 1.5,
      vy = p.vy + dt * (Math.sin(heading) * 72 + wy - p.vy) * 1.5;
    let x = p.x + vx * dt,
      y = p.y + vy * dt;
    const dx = (x - 360) / 310,
      dy = (y - 196) / 153,
      len = Math.hypot(dx, dy);
    if (len > 1) {
      x = 360 + (dx / len) * 310;
      y = 196 + (dy / len) * 153;
      const nx = (x - 360) / (310 * 310),
        ny = (y - 196) / (153 * 153),
        projection = (vx * nx + vy * ny) / (nx * nx + ny * ny);
      if (projection > 0) {
        vx -= projection * nx;
        vy -= projection * ny;
      }
    }
    return { x, y, vx, vy, heading, t };
  }
  return { initial, advance };
})();
if (typeof module !== "undefined") module.exports = Model;
