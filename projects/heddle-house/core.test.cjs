const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("The shed interlaces the weft with the selected shafts and stores its draft", () => {
  assert.deepEqual(M.pick(1, "basket", "red").over.slice(0, 8), [
    true,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
  ]);
  assert.deepEqual(M.pick(4, "point", "gold").over.slice(0, 6), [
    false,
    false,
    true,
    false,
    true,
    false,
  ]);
  assert.equal(M.example().length, 15);
});
