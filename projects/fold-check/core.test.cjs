const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("Eight-page nesting, blank padding and mirrored binding", () => {
  assert.deepEqual(Model.impose(Model.example), [
    [
      [8, 1],
      [2, 7],
    ],
    [
      [6, 3],
      [4, 5],
    ],
  ]);
  assert.deepEqual(Model.impose(["A", "B", "C"], true), [
    [
      [1, 4],
      [3, 2],
    ],
  ]);
  assert.throws(() => Model.impose([]));
});
