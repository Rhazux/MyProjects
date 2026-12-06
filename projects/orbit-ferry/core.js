const Model = (() => {
  const radius = 108,
    mu = 3600,
    tick = 0.13,
    speed = Math.sqrt(mu / radius);
  function flight(degrees, percent) {
    let x = radius,
      y = 0,
      vx = 0,
      vy = -speed,
      burn = -1;
    const points = [];
    const burnTime = (((degrees * Math.PI) / 180) * radius) / speed;
    for (let n = 0; n < 1500; n++) {
      if (burn < 0 && n * tick >= burnTime) {
        const k = 1 + percent / 100;
        vx *= k;
        vy *= k;
        burn = n;
      }
      const r = Math.hypot(x, y);
      points.push({ x, y, vx, vy, r });
      if (r < 37 || r > 540) break;
      const a = -mu / (r * r * r),
        nx = x + vx * tick + 0.5 * a * x * tick * tick,
        ny = y + vy * tick + 0.5 * a * y * tick * tick;
      const nr = Math.hypot(nx, ny),
        na = -mu / (nr * nr * nr);
      vx += 0.5 * (a * x + na * nx) * tick;
      vy += 0.5 * (a * y + na * ny) * tick;
      x = nx;
      y = ny;
      if (burn >= 0 && n - burn > 810) break;
    }
    return { points, burn };
  }
  return { radius, flight };
})();
if (typeof module !== "undefined") module.exports = Model;
