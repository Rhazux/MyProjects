const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("fixed ballots can give different seats under two valid plans", () => {
  const a = M.tally(M.plan(false)),
    b = M.tally(M.plan(true));
  assert.ok([...a, ...b].every((w) => w.valid));
  assert.equal(
    a.reduce((s, w) => s + w.amber, 0),
    b.reduce((s, w) => s + w.amber, 0),
  );
  assert.notDeepEqual(
    a.map((w) => w.winner),
    b.map((w) => w.winner),
  );
});
test("islands and empty districts are invalid", () => {
  const m = Array(24).fill(1);
  m[0] = m[23] = 0;
  const r = M.tally(m);
  assert.equal(r[0].parts, 2);
  assert.equal(r[2].parts, 0);
  assert.ok(r.every((w) => !w.valid));
});
