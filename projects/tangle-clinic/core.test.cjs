const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("each rosette has an open and a tangled embedding", () => {
  for (const n of [5, 6, 7]) {
    assert.equal(M.crossings(M.pattern(n, true)).length, 0);
    assert.equal(M.obstructions(M.pattern(n, true)).length, 0);
    assert.ok(M.crossings(M.pattern(n, false)).length > 0);
  }
});
test("only interior crossings count and bead stays in hoop", () => {
  const p = (x, y) => ({ x, y });
  assert.deepEqual(M.intersection(p(0, 0), p(4, 4), p(0, 4), p(4, 0)), p(2, 2));
  assert.equal(M.intersection(p(0, 0), p(1, 1), p(1, 1), p(2, 0)), null);
  const g = M.pattern(5);
  M.move(g, 0, 900, 225);
  assert.equal(g.points[0].x, 424);
  g.points.fill({ x: 248, y: 225 });
  assert.ok(M.obstructions(g).length);
});
