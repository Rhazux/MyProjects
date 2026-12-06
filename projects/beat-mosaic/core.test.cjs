const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("Three over four repeats in twelve eighth notes with an exact PCM length", () => {
  assert.equal(Model.cycle(3, 4), 12);
  assert.equal(Model.cycle(6, 4), 12);
  const buf = Model.bounce(
    [
      [true, false, true],
      [true, false, false, true],
    ],
    120,
  );
  assert.equal(buf.byteLength, 44 + 2 * 66150);
  assert.equal(new DataView(buf).getUint32(24, true), 22050);
});
