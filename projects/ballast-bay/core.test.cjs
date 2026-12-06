const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("Centreline cargo creates draft without a heel or trim moment", () => {
  const a = M.initial().map((v) => ({ ...v, bay: 0, side: 0 }));
  const t = M.target(a);
  assert.deepEqual(t, { draft: 66 * 0.65, trim: 0, heel: 0 });
  a[2].side = 1;
  assert.equal(M.target(a).draft, t.draft);
  assert.ok(M.target(a).heel > 0);
  a[2].on = false;
  assert.equal(M.target(a).draft, 54 * 0.65);
});
test("The damped hull settles onto equilibrium", () => {
  const t = M.target(M.initial()),
    p = { draft: 0, trim: 0, heel: 0 },
    v = { ...p };
  for (let i = 0; i < 800; i++) M.approach(p, v, t, 0.01);
  assert.ok(Math.abs(p.draft - t.draft) < 0.001);
});
