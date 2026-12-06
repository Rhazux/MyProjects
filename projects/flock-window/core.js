const Flock = (() => {
  const roosts = { east: { x: 705, y: 108 }, west: { x: 100, y: 91 } };
  const islands = [
    { x: 432, y: 255, r: 47 },
    { x: 600, y: 161, r: 30 },
    { x: 256, y: 158, r: 31 },
  ];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  function initial() {
    return Array.from({ length: 14 }, (_, i) => ({
      id: i + 1,
      x: 137 + (i % 5) * 36 + 8 * Math.sin(i),
      y: 267 + Math.floor(i / 5) * 32 + 9 * Math.cos(i),
      vx: 9 * Math.cos(i),
      vy: 7 * Math.sin(i),
      home: false,
    }));
  }
  function tick(birds, lantern, mode, which, clock) {
    const goal = roosts[which],
      dt = 1 / 30;
    return birds.map((b) => {
      if (b.home) return b;
      let fx = 7 * Math.cos(clock * 0.45 + b.id),
        fy = 5 * Math.sin(clock * 0.61 + b.id);
      for (const o of birds) {
        if (o.id === b.id || o.home) continue;
        const dx = o.x - b.x,
          dy = o.y - b.y,
          d = Math.hypot(dx, dy);
        if (d > 0 && d < 29) {
          fx -= (dx / d) * (29 - d) * 4;
          fy -= (dy / d) * (29 - d) * 4;
        } else if (d < 95) {
          fx += dx * 0.06 + (o.vx - b.vx) * 0.045;
          fy += dy * 0.06 + (o.vy - b.vy) * 0.045;
        }
      }
      const dx = lantern.x - b.x,
        dy = lantern.y - b.y,
        d = Math.hypot(dx, dy);
      if (d > 1 && d < 204) {
        const strength =
          mode === "call"
            ? Math.min(90, d * 1.35)
            : -Math.min(120, (204 - d) * 1.25);
        fx += (dx / d) * strength;
        fy += (dy / d) * strength;
      }
      for (const o of islands) {
        const dx = b.x - o.x,
          dy = b.y - o.y,
          d = Math.hypot(dx, dy) || 1;
        if (d < o.r + 36) {
          const push = (o.r + 36 - d) * 4;
          fx += (dx / d) * push;
          fy += (dy / d) * push;
        }
      }
      let vx = (b.vx + fx * dt) * 0.987,
        vy = (b.vy + fy * dt) * 0.987;
      const speed = Math.hypot(vx, vy);
      if (speed > 70) {
        vx *= 70 / speed;
        vy *= 70 / speed;
      }
      let x = clamp(b.x + vx * dt, 24, 776),
        y = clamp(b.y + vy * dt, 23, 417);
      if (x === 24 || x === 776) vx *= -0.75;
      if (y === 23 || y === 417) vy *= -0.75;
      for (const o of islands) {
        const dx = x - o.x,
          dy = y - o.y,
          d = Math.hypot(dx, dy);
        if (d < o.r) {
          x = o.x + (d ? dx / d : 1) * o.r;
          y = o.y + (d ? dy / d : 0) * o.r;
          vx *= 0.65;
          vy *= 0.65;
        }
      }
      const home = Math.hypot(x - goal.x, y - goal.y) <= 45;
      return { ...b, x, y, vx, vy, home };
    });
  }
  return { initial, tick, roosts, islands };
})();
if (typeof module !== "undefined") module.exports = Flock;
