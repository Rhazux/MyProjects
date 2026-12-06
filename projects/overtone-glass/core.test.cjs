const test = require("node:test"),
  assert = require("node:assert/strict");
const { pitch, turn, wave } = require("./core.js");
test("added water lowers the fundamental, rim crossing remains continuous and WAV durations include release", () => {
  assert.equal(pitch(0, 0), 392);
  assert.ok(pitch(0, 100) < pitch(0, 50));
  assert.ok(Math.abs(turn(3.13, -3.13)) < 0.03);
  const b = Buffer.from(wave([{ start: 0, hz: 392, length: 0.5 }], 1000));
  assert.equal(b.readUInt32LE(40), 1360);
  assert.ok(b.subarray(44).some(Boolean));
});
