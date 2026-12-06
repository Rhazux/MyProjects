const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("Two anchors scale the original times and adjacent cues remain separate", () => {
  const c = Model.parse(Model.example);
  const r = Model.retime(c, 1000, 2000, 9000, 14000);
  assert.deepEqual([r[0].start, r[0].end], [2000, 5000]);
  assert.deepEqual(Model.parse(Model.serialize(r)), r);
  assert.throws(() => Model.retime(c, 0, 0, 0, 1000));
  assert.equal(
    Model.overlaps([
      { start: 0, end: 10 },
      { start: 10, end: 15 },
    ]).size,
    0,
  );
  assert.throws(() => Model.parse("1\n00:99:00,000 --> 00:01:00,000\nx"));
});
