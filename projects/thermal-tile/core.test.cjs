const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("Conductive tiles conserve heat and blocked seams stop transfer", () => {
  let a = [100, 0];
  assert.deepEqual(M.advance(a, 2, 1, new Set(), 0.2), [80, 20]);
  assert.deepEqual(M.advance(a, 2, 1, new Set([M.key(0, 1)]), 0.2), a);
  assert.deepEqual(a, [100, 0]);
});
test("Stable diffusion stays within original bounds", () => {
  let a = Array(9).fill(0);
  a[4] = 100;
  for (let i = 0; i < 80; i++) a = M.advance(a, 3, 3, new Set(), 0.24);
  assert.ok(a.every((n) => n >= 0 && n <= 100));
  assert.ok(Math.abs(a.reduce((s, n) => s + n, 0) - 100) < 1e-8);
});
