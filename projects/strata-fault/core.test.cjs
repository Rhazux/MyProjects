const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("aligned rock contacts coincide across both blocks", () => {
  const x = 620;
  for (let i = 0; i < 8; i++)
    assert.equal(M.layer(x, M.contact(x, i, 0) + 0.1, 0), i);
});
test("a core records the offset and preserves its sample", () => {
  const a = M.core(620, 0);
  assert.notDeepEqual(M.core(620, 80), a);
  assert.deepEqual(a, M.core(620, 0));
  assert.deepEqual(M.core(120, 50), M.core(120, -55));
});
