const test = require("node:test");
const assert = require("node:assert/strict");
const { solve } = require("./core.js");
test("Finite pairs, nearest lower total and a greedy counterexample", () => {
  const rack = [
    [20, 2],
    [5, 1],
  ];
  assert.deepEqual(solve(110, 20, rack), {
    total: 110,
    plates: [20, 20, 5],
    shortfall: 0,
  });
  assert.deepEqual(solve(107.5, 20, rack), {
    total: 100,
    plates: [20, 20],
    shortfall: 7.5,
  });
  assert.deepEqual(
    solve(100, 20, [
      [25, 1],
      [20, 2],
    ]).plates,
    [20, 20],
  );
});
test("Plate count wins first and larger denominations break ties", () => {
  assert.deepEqual(
    solve(40, 20, [
      [5, 2],
      [10, 1],
    ]).plates,
    [10],
  );
  assert.deepEqual(
    solve(40, 20, [
      [5, 2],
      [4, 1],
      [6, 1],
    ]).plates,
    [6, 4],
  );
});
test("Empty shelves, bare bar, impossible bar and quarter-kilogram input", () => {
  assert.equal(solve(30, 20, []).shortfall, 10);
  assert.deepEqual(solve(20, 20, []).plates, []);
  assert.equal(solve(19.75, 20, []).total, null);
  assert.deepEqual(solve(20.5, 20, [[0.25, 1]]).plates, [0.25]);
  assert.throws(() => solve(20.1, 20, []), /steps/);
  assert.throws(() => solve(100, 20, [[5, 1.5]]), /whole/);
});
