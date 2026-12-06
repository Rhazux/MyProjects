const notes = {
  C4: 261.63,
  E4: 329.63,
  G4: 392,
  A4: 440,
  C5: 523.25,
  D5: 587.33,
};
function demo() {
  return {
    origin: 76,
    rails: [
      [42, 76, 229, 133],
      [175, 176, 388, 220],
      [323, 264, 556, 305],
    ],
    bells: [
      [143, 101, "C4"],
      [309, 197, "E4"],
      [523, 292, "G4"],
    ],
  };
}
function railOK(r) {
  return (
    r.length === 4 &&
    r.every(Number.isFinite) &&
    r[0] >= 8 &&
    r[2] <= 632 &&
    r[2] - r[0] >= 18 &&
    r[1] >= 36 &&
    r[1] <= 340 &&
    r[3] >= 36 &&
    r[3] <= 340
  );
}
function bellOK(b) {
  return (
    Number.isFinite(b[0]) &&
    Number.isFinite(b[1]) &&
    b[0] >= 8 &&
    b[0] <= 632 &&
    b[1] >= 20 &&
    b[1] <= 342 &&
    Object.hasOwn(notes, b[2])
  );
}
function simulate(plan) {
  const dt = 1 / 120,
    radius = 5,
    points = [[plan.origin, 17]],
    hits = [],
    struck = new Set();
  let x = plan.origin,
    y = 17,
    vx = 0,
    vy = 0;
  const rails = plan.rails.map(([ax, ay, bx, by]) => {
    const len = Math.hypot(bx - ax, by - ay),
      tx = (bx - ax) / len,
      ty = (by - ay) / len;
    return { ax, ay, len, tx, ty, nx: ty, ny: -tx };
  });
  let end = "Time limit";
  for (let step = 1; step <= 1080; step++) {
    const ox = x,
      oy = y;
    vy += 435 * dt;
    x += vx * dt;
    y += vy * dt;
    for (const r of rails) {
      const offset = (x - r.ax) * r.nx + (y - r.ay) * r.ny;
      const previous = (ox - r.ax) * r.nx + (oy - r.ay) * r.ny;
      const along = (x - r.ax) * r.tx + (y - r.ay) * r.ty;
      const normal = vx * r.nx + vy * r.ny;
      if (
        along >= 0 &&
        along <= r.len &&
        offset <= radius &&
        previous >= radius - 0.3 &&
        normal < 0
      ) {
        x += (radius - offset) * r.nx;
        y += (radius - offset) * r.ny;
        const tangent = (vx * r.tx + vy * r.ty) * 0.9994,
          bounce = normal < -30 ? -normal * 0.1 : 0;
        vx = tangent * r.tx + bounce * r.nx;
        vy = tangent * r.ty + bounce * r.ny;
      }
    }
    plan.bells.forEach(([bx, by, note], i) => {
      if (!struck.has(i) && Math.hypot(x - bx, y - by) < 15) {
        struck.add(i);
        hits.push({ i, note, step, time: step * dt });
      }
    });
    points.push([x, y]);
    if (y > 371 || x < -12 || x > 652) {
      end = "Left the cabinet";
      break;
    }
  }
  return { points, hits, end };
}
const workshop = { demo, simulate, railOK, bellOK, notes };
if (typeof module !== "undefined" && module.exports) module.exports = workshop;
