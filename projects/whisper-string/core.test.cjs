const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("A touched midpoint rejects odd modes and a pluck at that node goes quiet", () => {
  const m = M.modes(0.3, 0.7, 2);
  assert.ok(m.every((v, i) => (i + 1) % 2 === 0 || v === 0));
  const second =
    (2 * 0.7 * Math.sin(2 * Math.PI * 0.3)) / (Math.PI ** 2 * 4 * 0.3 * 0.7);
  assert.ok(Math.abs(m[1] - second) < 1e-12);
  assert.ok(m[1] > 0);
  assert.ok(M.modes(0.5, 0.8, 2).every((v) => v === 0));
});
test("The WAV contains signed 16-bit mono samples for the complete note", () => {
  const s = M.samples(M.modes(0.27, 0.8, 0), 110, 8000);
  assert.ok(s.some((x) => Math.abs(x) > 0.01));
  const b = M.wav(s, 8000);
  assert.equal(new DataView(b.buffer).getUint32(40, true), s.length * 2);
  assert.equal(b.length, 44 + 2 * s.length);
});
