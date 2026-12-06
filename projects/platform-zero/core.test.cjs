const test = require("node:test"),
  assert = require("node:assert/strict"),
  { plan } = require("./core.js");
test("The browser board releases platforms at the same half-open boundary as the CLI", () => {
  const rows = [
    ["Ash", "08:10", "08:20"],
    ["Elm", "08:00", "08:10"],
    ["Birch", "08:05", "08:15"],
  ];
  assert.equal(plan(rows, 0).count, 2);
  assert.equal(plan(rows, 1).count, 3);
  assert.deepEqual(plan(rows, 0).peak, {
    start: 485,
    end: 490,
    names: ["Birch", "Elm"],
  });
  assert.equal(plan([], 0).count, 0);
  assert.throws(() => plan([["A", "23:55", "01:00"]], 0));
});
