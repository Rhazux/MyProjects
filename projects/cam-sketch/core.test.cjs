const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("Station midpoints and periodic closure agree with the drawing", () => {
  const s = Model.presets[0];
  assert.equal(Model.lift(s, 112.5), 10);
  assert.equal(Model.lift(s, 360), 0);
  assert.equal(Model.lift(s, -90), s[6]);
  assert.equal(Model.csv(s).trim().split("\n").length, 361);
});
