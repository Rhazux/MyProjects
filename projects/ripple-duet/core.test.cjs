const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("Paired emitters cancel at an equidistant point in antiphase, and distant points wait for the front", () => {
  const p = [
    { x: -20, y: 0 },
    { x: 20, y: 0 },
  ];
  assert.ok(Math.abs(m.height(0, 0, p, 40, Math.PI, 70)) < 1e-10);
  assert.equal(m.height(0, 0, p, 40, 0, 10), 0);
  assert.ok(Math.abs(m.height(0, 0, p, 40, 0, 60)) > 1);
});
