const test = require("node:test"),
  assert = require("node:assert/strict"),
  model = require("./core.js");
test("Reversing a crossing restores order while the top strand remains identifiable", () => {
  const woven = model.weave(3, [
    { left: 0, top: 1 },
    { left: 0, top: 0 },
  ]);
  assert.deepEqual(woven.order, [0, 1, 2]);
  assert.deepEqual(
    woven.rows.map((r) => r.upper),
    [1, 1],
  );
  assert.throws(() => model.weave(3, [{ left: 2, top: 0 }]));
});
