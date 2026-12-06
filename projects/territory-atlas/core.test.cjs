const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("Weighted regions tile the land exactly; a stronger site can dominate", () => {
  const land = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ],
    a = { x: 2, y: 5, r: 0 },
    b = { x: 8, y: 5, r: 0 };
  assert.equal(M.area(M.cell([a, b], 0, land)), 50);
  b.r = 9;
  assert.equal(M.area(M.cell([a, b], 1, land)), 100);
  assert.equal(M.area(M.cell([a, b], 0, land)), 0);
  assert.ok(M.contains(4, 4, land));
  assert.equal(M.area(M.cell([a, a], 1, land)), 0);
});
