const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("Foragers deliver both harvests and preserve every grain en route", () => {
  const p = m.defaults(),
    s = m.colony(p);
  for (let i = 0; i < 2400; i++) {
    m.advance(s, p, 0.04);
    assert.equal(
      s.supply.reduce((a, b) => a + b, 0) +
        s.returned.reduce((a, b) => a + b, 0) +
        s.ants.filter((a) => a.carrying).length,
      16,
    );
  }
  assert.deepEqual(s.returned, [8, 8]);
  assert.deepEqual(m.point(m.route(p[0]), 0).x, m.home.x);
});
