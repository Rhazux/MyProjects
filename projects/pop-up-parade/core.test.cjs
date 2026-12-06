const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("both leaves keep their crease length and fit between closed leaves and stand above an open card", () => {
  for (const t of [0, 32, 97, 145, 180]) {
    const { a, b, ridge } = M.linkage(t, 70);
    for (const q of [a, b])
      assert.ok(
        Math.abs(Math.hypot(q[0] - ridge[0], q[1] - ridge[1]) - 70) < 1e-8,
      );
  }
  assert.ok(M.linkage(180, 70).ridge[1] > 45);
  assert.ok(Math.abs(M.linkage(0, 70).a[0]) < 1e-10);
  assert.equal(new Set(M.slots(5)).size, 5);
});
