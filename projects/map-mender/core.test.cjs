const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("A seeded deal is reproducible and every fragment locks in precisely one upright bay", () => {
  const p = m.deal(41);
  assert.deepEqual(p, m.deal(41));
  assert.equal(new Set(p.map((v) => v.tile)).size, 6);
  for (const v of p) {
    assert.ok(m.fits({ ...v, rotation: 0 }, v.tile));
    assert.ok(!m.fits({ ...v, rotation: 1 }, v.tile));
  }
  assert.equal(new Set(p.map((v) => m.outline(v.tile))).size, 6);
});
