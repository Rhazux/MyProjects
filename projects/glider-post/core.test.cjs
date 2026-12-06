const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  g = require("./core.js");
test("a thrown sheet touches ground exactly and different folds alter range", () => {
  const a = g.simulate(),
    b = g.simulate({ fold: "dart" });
  assert.equal(a.at(-1).y, 0);
  assert.ok(a.every((p) => p.y >= 0));
  assert.notEqual(a.at(-1).x, b.at(-1).x);
  assert.equal(g.csv(a).split("\n").length, a.length + 1);
});
