const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("carrier changes relative pigment order", () => {
  const a = M.make([1, 1, 1], "water"),
    b = M.make([1, 1, 1], "spirit");
  a.time = b.time = 6;
  assert(M.bands(a)[0].height > M.bands(a)[2].height);
  assert(M.bands(b)[2].height > M.bands(b)[0].height);
});
test("a strip retains its own recipe and the front is bounded", () => {
  const d = [2, 1, 3],
    q = M.make(d, "water");
  d[0] = 0;
  assert.equal(q.drops[0], 2);
  assert.equal(M.front(24), 1);
  assert.equal(M.make([0, 0, 0], "salt"), null);
});
