const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("brushing removes local cover monotonically", () => {
  const q = M.initial(),
    a = q.slice();
  M.brush(q, 163, 156, 55);
  assert(q.some((v, i) => v < a[i]));
  assert.equal(q[0], a[0]);
  assert(M.exposed(q, 0) > M.exposed(a, 0));
});
test("handles edge and repeated strokes", () => {
  const q = M.initial();
  for (let i = 0; i < 20; i++) M.brush(q, 0, 0, 60);
  assert(q.every((v) => v >= 0 && v <= 1));
});
