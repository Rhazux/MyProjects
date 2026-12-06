const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("a fastest expedition takes seventeen minutes and uses only legal crossings", () => {
  const t = [1, 2, 5, 10],
    plan = M.best(0, t);
  let state = 0,
    sum = 0;
  for (const party of plan.path) {
    const m = M.trip(state, party, t);
    state = m.state;
    sum += m.cost;
  }
  assert.equal(sum, 17);
  assert.equal(state, 31);
  assert.equal(M.best(0, [1, 1, 1, 1]).cost, 5);
  assert.equal(M.trip(0, [0, 0], t), null);
  assert.equal(M.parse("1,2,0,3"), null);
});
