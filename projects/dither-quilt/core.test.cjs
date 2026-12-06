const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("a uniform gray resolves to different inks only when its residual or threshold is used", () => {
  const data = Array(8 * 8 * 3).fill(127),
    inks = [
      [0, 0, 0],
      [255, 255, 255],
    ];
  assert.equal(new Set(M.print(data, 8, 8, inks, "nearest").out).size, 1);
  for (const method of ["ordered", "diffuse"])
    assert.deepEqual(
      [...new Set(M.print(data, 8, 8, inks, method).out)].sort(),
      [0, 1],
    );
  assert.deepEqual(M.rgb("#204060"), [32, 64, 96]);
});
