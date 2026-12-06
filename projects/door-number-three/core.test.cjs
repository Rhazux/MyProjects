const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("host preserves exactly one alternative and the prize", () => {
  const rand = M.rng(9);
  for (let n = 3; n <= 6; n++)
    for (let p = 0; p < n; p++)
      for (let g = 0; g < n; g++) {
        const r = M.deal(n, p, g, rand);
        assert.equal(r.opened.length, n - 2);
        assert.ok(!r.opened.includes(g));
        assert.notEqual(r.alternative, p);
        assert.equal(r.alternative === g, p !== g);
      }
});
test("paired simulation is reproducible with complementary results", () => {
  const a = M.compare(3, 500, M.rng(23));
  assert.deepEqual(a, M.compare(3, 500, M.rng(23)));
  assert.equal(a.stay + a.swap, 500);
  assert.ok(a.swap > a.stay);
});
