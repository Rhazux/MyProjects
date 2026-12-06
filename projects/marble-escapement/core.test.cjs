const test = require("node:test"),
  assert = require("node:assert/strict");
const { demo, simulate, railOK, bellOK } = require("./core.js");
test("the three-rail score plays in order and a free fall misses the rack", () => {
  const p = demo();
  assert.deepEqual(
    simulate(p).hits.map((h) => h.note),
    ["C4", "E4", "G4"],
  );
  p.rails = [];
  assert.equal(simulate(p).hits.length, 0);
  assert.equal(railOK([100, 40, 90, 120]), false);
  assert.equal(bellOK([100, 500, "C4"]), false);
});
