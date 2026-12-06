const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("Two diagonals cross at (50,50); backward and parallel rays give no fix", () => {
  const a = { x: 20, y: 20, deg: 45 },
    b = { x: 80, y: 20, deg: 315 };
  const f = Model.fix(a, b);
  assert.ok(Math.abs(f.x - 50) < 1e-8 && Math.abs(f.y - 50) < 1e-8);
  assert.equal(Model.fix(a, { ...b, deg: 45 }).state, "parallel");
  assert.equal(Model.fix({ ...a, deg: 225 }, b).state, "behind");
});
