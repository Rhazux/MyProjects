const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("Ripcord speed and direction control spin, tiny gestures stay put", () => {
  assert.equal(M.spinFromPull(4, 200), 0);
  assert.ok(M.spinFromPull(80, 400) < M.spinFromPull(80, 200));
  assert.equal(M.spinFromPull(-80, 200), -M.spinFromPull(80, 200));
});
test("Opposite angular momentum reverses precession; faster spin reduces it", () => {
  const f = (w) => {
    let s = { spin: 0, azimuth: 0, omega: w };
    M.advance(s, 0.01);
    return s.azimuth;
  };
  assert.equal(f(40), -f(-40));
  assert.ok(Math.abs(f(40) - 2 * f(80)) < 1e-10);
  assert.ok(Math.abs(Math.hypot(...M.axis(0.72, 27)) - 1) < 1e-10);
});
