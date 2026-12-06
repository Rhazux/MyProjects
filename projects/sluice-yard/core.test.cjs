const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("A closed tank conserves particles and dense sand displaces water", () => {
  assert.deepEqual(
    [...Model.step(Uint8Array.from([2, 1, 3]), 0, 0, 1, 3)],
    [1, 2, 3],
  );
  let a = Model.basin();
  const counts = (v) => [1, 2, 3].map((x) => v.filter((n) => n === x).length),
    before = counts(a);
  for (let i = 0; i < 40; i++) a = Model.step(a, i % 4, i);
  assert.deepEqual(counts(a), before);
});
