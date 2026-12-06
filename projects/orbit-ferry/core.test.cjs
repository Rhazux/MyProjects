const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("A zero impulse stays circular while prograde and retrograde burns change the radial range", () => {
  const zero = m.flight(80, 0),
    out = m.flight(60, 15),
    inside = m.flight(60, -18);
  assert.ok(zero.points.every((p) => Math.abs(p.r - m.radius) < 0.01));
  assert.ok(out.burn > 0);
  assert.ok(Math.max(...out.points.map((p) => p.r)) > 140);
  assert.ok(Math.min(...inside.points.map((p) => p.r)) < 75);
});
