const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("five gates cover every rack, the four-gate prefix has a counterexample", () => {
  assert.equal(M.inspect(M.full).passed, 24);
  const bad = M.inspect(M.full.slice(0, -1)).first;
  assert.ok(bad);
  assert.notDeepEqual(M.trace(bad, M.full.slice(0, -1)).at(-1), [1, 2, 3, 4]);
});
test("exchange preserves already ordered pairs and the input rack", () => {
  const a = [3, 1, 2, 4];
  assert.deepEqual(M.exchange(a, [0, 1]), [1, 3, 2, 4]);
  assert.deepEqual(a, [3, 1, 2, 4]);
});
