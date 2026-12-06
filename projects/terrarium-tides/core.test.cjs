const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  t = require("./core.js");
test("mature plants spread once and stressed plants vacate their bed", () => {
  const s = t.initial();
  s.beds = [null, t.plant("fern", 6, 5), null];
  s.day = 2;
  const r = t.tick(s);
  assert.equal(r.state.beds.filter(Boolean).length, 2);
  assert.equal(s.beds.filter(Boolean).length, 1);
  s.water = 0;
  s.light = 10;
  s.beds = [t.plant("moss", 1, 1)];
  assert.equal(t.tick(s).state.beds[0], null);
  s.water = 95;
  t.mist(s);
  assert.equal(s.water, 100);
});
