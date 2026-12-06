const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("derive run clues and accept a second valid arrangement", () => {
  assert.deepEqual(M.runs([1, 1, -1, 1, 0]), [2, 1]);
  const a = M.preset("blank"),
    b = a.slice();
  a[0] = a[6] = 1;
  b[1] = b[5] = 1;
  const check = M.matches(b, M.clues(a));
  assert.ok([...check.rows, ...check.cols].every(Boolean));
  b[0] = 1;
  assert.equal(M.matches(b, M.clues(a)).rows[0], false);
});
