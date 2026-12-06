const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("A primed column transfers conservatively and stops at balance", () => {
  const s = M.fresh();
  s.fill = 1;
  for (let i = 0; i < 900; i++) M.advance(s, 10, 0.03);
  assert.ok(s.left < 35);
  assert.ok(Math.abs(s.left + s.right - 68) < 1e-8);
  assert.ok(s.left >= s.right - 1e-5);
});
test("High outlets and broken columns cannot draw water", () => {
  const s = M.fresh();
  s.fill = 1;
  assert.equal(M.rate(s, 65), 0);
  M.vent(s);
  assert.equal(M.advance(s, 5, 1), 0);
});
