const Glider = (() => {
  const folds = {
    dart: [0.062, 0.015],
    glider: [0.091, 0.023],
    swept: [0.078, 0.018],
  };
  function simulate({
    fold = "glider",
    trim = 0,
    speed = 10,
    angle = 19,
  } = {}) {
    const [lift, drag] = folds[fold] || folds.glider;
    const theta = (angle * Math.PI) / 180;
    let x = 0,
      y = 2.4,
      vx = speed * Math.cos(theta),
      vy = speed * Math.sin(theta);
    const dt = 0.025,
      points = [{ x, y, t: 0 }];
    for (let n = 1; n <= 1200; n++) {
      const v = Math.hypot(vx, vy);
      const cl = lift * (1 + trim * 0.065),
        cd = drag + 0.0007 * trim * trim;
      const ax = -v * (cd * vx + cl * vy),
        ay = v * (cl * vx - cd * vy) - 9.81;
      vx += ax * dt;
      vy += ay * dt;
      const nextX = x + vx * dt,
        nextY = y + vy * dt;
      if (nextY <= 0) {
        const part = y / (y - nextY);
        points.push({
          x: x + part * (nextX - x),
          y: 0,
          t: (n - 1 + part) * dt,
        });
        break;
      }
      x = nextX;
      y = nextY;
      points.push({ x, y, t: n * dt });
    }
    return points;
  }
  function csv(points) {
    return (
      "seconds,distance_m,height_m\n" +
      points
        .map((p) => [p.t, p.x, p.y].map((v) => v.toFixed(4)).join(","))
        .join("\n")
    );
  }
  return { simulate, csv };
})();
if (typeof module !== "undefined") module.exports = Glider;
