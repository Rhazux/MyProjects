const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("cube center gives square with area four", () => {
  const q = M.section("cube", 0, 0, 0);
  assert.equal(q.pairs.length, 4);
  assert.equal(q.area, 4);
});
test("center diagonal cuts hexagon; missed and coincident face are stable", () => {
  assert.equal(M.section("cube", 45, 35.264, 0).pairs.length, 6);
  assert.equal(M.section("cube", 0, 0, 2).area, 0);
  assert.equal(M.section("cube", 0, 0, 1).area, 4);
});
