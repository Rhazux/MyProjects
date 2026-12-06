const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("Both surveys have reachable treasures; pulses stop at solid rock", () => {
  for (const i of [0, 1]) {
    const c = m.start(i),
      area = m.survey(c, c.entrance, 90);
    for (const key of c.crystals)
      assert.ok(area.some((p) => p.x + "," + p.y === key));
    assert.equal(m.advance(c, c.entrance, "up"), null);
    assert.ok(m.survey(c, c.entrance, 2).every((p) => p.d <= 2));
  }
});
