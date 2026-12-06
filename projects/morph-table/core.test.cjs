const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("Swapping a correspondence preserves a bijection and both blend endpoints", () => {
  const [a, b] = M.originals(),
    ids = a.map((_, i) => i),
    map = M.swap(ids, 0, 3);
  assert.equal(new Set(map).size, 12);
  assert.deepEqual(M.blend(a, b, map, 0), a);
  assert.deepEqual(M.blend(a, b, map, 1)[0], b[3]);
  assert.equal(M.blend([[0, 1]], [[1, 0]], [0], 0.5)[0][0], 0.5);
});
