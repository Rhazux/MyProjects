const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("Two adjacent mirror images fold to the same glass location", () => {
  const a = (Math.PI / 6) * 0.35,
    b = (2 * Math.PI) / 6 - a,
    r = 100;
  for (const theta of [a, b]) {
    let p = m.fold(r * Math.cos(theta), r * Math.sin(theta), 6, 0);
    assert.ok(Math.abs(p.r - r) < 1e-8);
    assert.ok(Math.abs(p.u - 0.35) < 1e-8);
  }
  assert.match(m.sector(1, 6), /scale\(1 -1\)/);
});
