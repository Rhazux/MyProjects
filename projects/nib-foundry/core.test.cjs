const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("crosswise travel lays down a full ribbon and near-identical samples coalesce", () => {
  const p = M.corners([10, 10], [10, 30], 0, 6);
  assert.deepEqual(p, [
    [7, 10],
    [13, 10],
    [13, 30],
    [7, 30],
  ]);
  const s = [];
  M.sample(s, [10, 20]);
  M.sample(s, [10.4, 20]);
  assert.equal(s.length, 1);
  const o = M.oval(50, 50);
  assert.ok(Math.hypot(o[0][0] - o.at(-1)[0], o[0][1] - o.at(-1)[1]) < 0.001);
});
