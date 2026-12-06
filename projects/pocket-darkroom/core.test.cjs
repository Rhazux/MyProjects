const test = require("node:test"),
  assert = require("node:assert/strict");
const { mapTone, recipes, histogram } = require("./core.js");
test("control knots interpolate exactly, clipped inputs and source histogram remain bounded", () => {
  assert.equal(mapTone(recipes["Deep matte"], 128), 104);
  assert.equal(mapTone([0, 200, 40], 96), 100);
  assert.equal(mapTone([0, 200, 40], 999), 255);
  assert.equal(histogram([0, 7, 255])[0], 2);
  assert.equal(histogram([255])[31], 1);
});
