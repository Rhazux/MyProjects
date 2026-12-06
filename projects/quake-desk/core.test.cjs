const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("fixed equilibrium remains at rest", () => {
  const m = M.initial();
  M.step(m, 0, 0, 50, 2, 0.01);
  assert.deepEqual(m.x, [0, 0, 0]);
});
test("driving the base propagates upward and damping removes energy", () => {
  const m = M.initial();
  let max = 0;
  for (let i = 0; i < 6000; i++) {
    const t = i / 120,
      base = M.pulse(t);
    M.step(m, base, (base - M.pulse(t - 1 / 120)) * 120, 40, 4, 1 / 120);
    max = Math.max(max, Math.abs(m.x[2]));
  }
  assert(max > 1);
  assert(Math.abs(m.x[2]) < 0.2);
});
