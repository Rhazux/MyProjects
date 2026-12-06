const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  f = require("./core.js");
test("a bird inside the destination settles; another bird cannot pass through an island", () => {
  const r = f.roosts.east,
    b = { id: 1, ...r, vx: 0, vy: 0, home: false };
  assert.equal(f.tick([b], r, "call", "east", 0)[0].home, true);
  const o = f.islands[0];
  const [m] = f.tick([{ ...b, x: o.x, y: o.y }], r, "drive", "east", 0);
  assert.ok(Math.hypot(m.x - o.x, m.y - o.y) >= o.r - 0.001);
});
test("a guided lantern can settle the whole flock at either destination", () => {
  for (const which of ["west", "east"]) {
    let birds = f.initial();
    const goal = f.roosts[which];
    for (let i = 0; i < 15000 && birds.some((b) => !b.home); i++) {
      const b = birds.find((b) => !b.home);
      let target = goal;
      if (which === "east" && b.x < 500) target = { x: 520, y: 345 };
      else if (which === "east" && b.x < 720 && b.y > 180)
        target = { x: 740, y: 219 };
      const a = Math.atan2(target.y - b.y, target.x - b.x);
      const lantern = { x: b.x + Math.cos(a) * 85, y: b.y + Math.sin(a) * 85 };
      birds = f.tick(birds, lantern, "call", which, i / 30);
    }
    assert.equal(birds.filter((b) => b.home).length, 14, which);
  }
});
