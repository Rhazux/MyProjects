const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("The second O in MOON is the first missing physical piece", () => {
  const stock = { ...Model.drawer(), O: 1 };
  const r = Model.compose("MOON", stock);
  assert.deepEqual(r.missing, [{ letter: "O", row: 0, col: 2 }]);
  assert.equal(stock.O, 1);
  assert.throws(() => Model.compose("A&B", stock));
  assert.equal(Model.compose("NIGHT\nMARKET", Model.drawer()).remaining.T, 0);
});
