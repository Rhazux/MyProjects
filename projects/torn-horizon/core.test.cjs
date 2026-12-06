const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("tears span the whole sheet and keep their ends; moving a layer preserves its paper", () => {
  const p = M.profile(
    [
      [500, 50],
      [100, 130],
    ],
    2,
  );
  assert.equal(p.length, 181);
  assert.ok(Math.abs(p[0][1] - 130) < 4);
  assert.ok(Math.abs(p.at(-1)[1] - 50) < 4);
  assert.deepEqual(M.forward(["A", "B", "C"], 1), ["A", "C", "B"]);
  assert.equal(M.add(Array(12), {}).length, 12);
});
