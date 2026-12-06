const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("all light curves repeat at their true period", () =>
  M.stars.forEach((s, k) => {
    for (const t of [0.4, 2, 7.3])
      assert(Math.abs(M.signal(t, k) - M.signal(t + s.p, k)) < 1e-10);
  }));
test("sampling a date replaces its existing reading and keeps temporal order", () => {
  const a = M.add([], 1, 0),
    b = M.add(M.add(a, 0.4, 0), 1, 0);
  assert.equal(b.length, 2);
  assert(b[0].t < b[1].t);
  assert(Math.abs(M.phase(5, 2) - 0.5) < 1e-8);
});
