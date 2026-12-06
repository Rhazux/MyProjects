const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("Polar reversal reverses a compass reading", () => {
  const m = { x: 300, y: 250, a: 0 };
  const [a, b] = M.unit([m], 450, 250);
  assert.ok(a > 0.999);
  assert.ok(Math.abs(b) < 1e-8);
  m.a = Math.PI;
  assert.ok(M.unit([m], 450, 250)[0] < -0.999);
});
test("Mapped lines are finite and terminate inside the sheet", () => {
  const t = M.trace([{ x: 350, y: 260, a: 0.3 }], 510, 180);
  assert.ok(t.length > 10 && t.length < 942);
  assert.ok(t.every((p) => p.every(Number.isFinite)));
  assert.deepEqual(M.unit([], 2, 3), [0, 0]);
});
