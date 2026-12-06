const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("joining weighted banners encodes and decodes BANANA", () => {
  let roots = M.forest("BANANA");
  assert.deepEqual(
    roots.map((r) => r.weight),
    [3, 1, 2],
  );
  assert.equal(M.join(roots, 0, 0), roots);
  while (roots.length > 1) roots = M.join(roots, ...M.light(roots));
  const bits = M.stream(roots[0], "BANANA");
  assert.equal(bits.length, 9);
  assert.equal(M.travel(roots[0], bits).at(-1).decoded, "BANANA");
  assert.deepEqual(M.forest("AAAA"), []);
});
