const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("Reed banks switch on closing and record only real strokes", () => {
  const a = M.stroke(0.2, 0.8, 5),
    b = M.stroke(0.8, 0.2, 5);
  assert.deepEqual(M.notes(a), [60, 67]);
  assert.deepEqual(M.notes(b), [62, 69]);
  assert.equal(M.stroke(0.2, 0.201, 4), null);
  assert.equal(M.append(Array(16).fill(a), b).length, 16);
});

test("WAV preserves stroke timing, sounding chords and silent air strokes", () => {
  const phrase = [M.stroke(0.2, 0.8, 5, 320), M.stroke(0.8, 0.3, 0, 180)],
    rate = 8000;
  const bytes = M.phraseWav(phrase, rate),
    view = new DataView(bytes.buffer);
  assert.equal(Buffer.from(bytes.slice(0, 4)).toString(), "RIFF");
  assert.equal(view.getUint32(24, true), rate);
  assert.equal(view.getUint32(40, true), 4000 * 2);
  assert.ok(bytes.slice(44, 44 + 2560 * 2).some((v) => v !== 0));
  assert.ok(bytes.slice(44 + 2560 * 2).every((v) => v === 0));
});
