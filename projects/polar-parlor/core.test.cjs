const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("Crossed bare polarizers extinguish and a half-wave plate rotates the field", () => {
  assert.equal(M.intensity([], 0, 550), 1);
  assert.ok(M.intensity([], 90, 550) < 1e-10);
  assert.ok(M.intensity([{ angle: 45, thick: 275 }], 90, 550) > 0.999);
});
test("Transmitted RGB is bounded under overlapping retarders", () => {
  const f = {
    shape: "diamond",
    x: 40,
    y: 20,
    angle: 31,
    rotation: 33,
    thick: 510,
  };
  assert.ok(M.inside(f, 40, 20));
  assert.ok(!M.inside(f, 145, 120));
  assert.ok(M.rgb([f, f], 33).every((v) => v >= 0 && v <= 255));
});
