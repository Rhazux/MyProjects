const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  s = require("./core.js");
test("a rod finds the same paw within angle rounding and never stretches", () => {
  const p = s.joints("armL", [55, 65])[2],
    a = s.solve("armL", p, 1);
  assert.deepEqual(a, [55, 65]);
  const end = s.joints("armL", s.solve("armL", { x: 9000, y: 3000 }, 1))[2];
  assert.ok(Math.hypot(end.x - 375, end.y - 218) <= 114.001);
});
test("a reel wraps and its middle is a smooth joint interpolation", () => {
  assert.deepEqual(s.sample(s.poses, 3), s.poses[0]);
  assert.equal(s.sample(s.poses, 0.5).ear, 6);
});
