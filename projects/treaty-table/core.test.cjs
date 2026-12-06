const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
const groups = [
  { weight: 4, order: [0, 2, 1] },
  { weight: 3, order: [1, 2, 0] },
  { weight: 2, order: [2, 1, 0] },
];
test("Transferred ballots reverse the plurality winner and conserve the electorate", () => {
  const r = m.count(groups);
  assert.deepEqual(m.plurality(r.rounds[0]), [0]);
  assert.equal(r.winner, 1);
  assert.deepEqual(r.rounds[1].votes, [4, 5, 0]);
  assert.equal(m.pairwise(groups)[1][0], 5);
});
test("A tied elimination requires a decision and a tied final count remains tied", () => {
  const g = groups.map((v, i) => ({ ...v, weight: i ? 2 : 3 }));
  assert.deepEqual(m.count(g).tied, [1, 2]);
  assert.equal(m.count(g, 2).winner, 1);
  assert.ok(m.count(groups.map((v) => ({ ...v, weight: 1 }))).finalTie);
});
