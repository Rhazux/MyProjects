const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("rule 90 expands a centered seed and wraps the boundary", () => {
  const seed = M.singleton(5);
  assert.deepEqual(M.step(seed, 90), [0, 1, 0, 1, 0]);
  assert.deepEqual(M.step([1, 0, 0], 90), [0, 1, 1]);
  assert.deepEqual(M.cloth(seed, 90, 3)[2], [1, 0, 0, 0, 1]);
  assert.deepEqual(seed, [0, 0, 1, 0, 0]);
});
test("uniform rules have uniform descendants", () => {
  assert.deepEqual(M.step([0, 1, 0], 255), [1, 1, 1]);
  assert.deepEqual(M.step([1, 1, 1], 0), [0, 0, 0]);
});
