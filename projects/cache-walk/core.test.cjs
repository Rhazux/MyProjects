const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("The fourth read evicts different blocks under FIFO and LRU", () => {
  const a = Model.parse("0 0x2 0 4");
  assert.equal(Model.replay(a, 2, 2, "LRU")[3].evicted, 2);
  assert.equal(Model.replay(a, 2, 2, "FIFO")[3].evicted, 0);
  assert.throws(() => Model.parse("-2"));
  assert.deepEqual(Model.replay(a, 2, 2, "LRU")[0].slots, [[0], []]);
});
