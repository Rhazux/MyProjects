const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("The default cabin clears the ridge; lowering the central pylon causes a strike", () => {
  const p = m.defaults();
  assert.ok(m.survey(p, 16).every((s) => s.clearance > 0));
  p[1].height = 14;
  assert.ok(m.survey(p, 16).some((s) => s.clearance <= 0));
  const a = m.supports(p);
  assert.equal(m.sample(a, 16, a[1].x).y, a[1].y);
});
