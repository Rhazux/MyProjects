const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("A low-energy seam is connected, avoids protection and removes the marked pixels", () => {
  const img = {
    w: 4,
    h: 3,
    data: new Uint8ClampedArray(48),
    mask: Int8Array.from([1, -1, 0, 0, 1, 0, -1, 0, 1, -1, 0, 0]),
  };
  const path = M.seam(img);
  assert.deepEqual([...path], [1, 2, 1]);
  const out = M.cut(img, path);
  assert.equal(out.w, 3);
  assert.equal(out.data.length, 36);
  assert.ok(!out.mask.includes(-1));
  assert.deepEqual([...out.mask], [1, 0, 0, 1, 0, 0, 1, 0, 0]);
});
