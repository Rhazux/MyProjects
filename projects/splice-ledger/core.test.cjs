const test = require("node:test");
const assert = require("node:assert/strict");
const { fixture, parse, encode, boundary, maxBytes } = require("./core.js");
test("Reopened cut preserves rate, 4,000 samples and both sample boundaries", () => {
  const cue = fixture(),
    cut = encode(cue, 2000, 6000),
    result = parse(cut);
  assert.equal(cut.byteLength, 8044);
  assert.equal(new DataView(cut).getUint32(40, true), 8000);
  assert.equal(result.rate, 8000);
  assert.deepEqual(result.samples, cue.samples.slice(2000, 6000));
  assert.equal(parse(encode({ ...cue, rate: 44100 }, 13, 37)).rate, 44100);
});
test("Odd padded metadata chunks can precede PCM", () => {
  const wav = encode(fixture(), 0, 4),
    withJunk = new Uint8Array(wav.byteLength + 10);
  withJunk.set(new Uint8Array(wav, 0, 12));
  withJunk.set([74, 85, 78, 75, 1, 0, 0, 0, 42, 0], 12);
  withJunk.set(new Uint8Array(wav, 12), 22);
  new DataView(withJunk.buffer).setUint32(4, withJunk.length - 8, true);
  assert.deepEqual(
    parse(withJunk.buffer).samples,
    fixture().samples.slice(0, 4),
  );
});
test("Reject damaged, unsupported, oversized and empty cuts; clip numeric endpoints", () => {
  const wav = encode(fixture(), 0, 4);
  assert.throws(() => parse(wav.slice(0, -2)), /size/);
  const stereo = wav.slice();
  new DataView(stereo).setUint16(22, 2, true);
  assert.throws(() => parse(stereo), /mono/);
  const corrupt = wav.slice();
  new DataView(corrupt).setUint32(40, 999, true);
  assert.throws(() => parse(corrupt), /Truncated/);
  assert.throws(() => parse(new ArrayBuffer(maxBytes + 1)), /4 MiB/);
  assert.throws(() => encode(fixture(), 6, 6), /nonempty/);
  assert.equal(boundary(-3, 8000, 10000), 0);
  assert.equal(boundary(4, 8000, 10000), 10000);
});
