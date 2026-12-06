const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("brush bridges skipped cells; empty columns are silent and pitch doubles over twelve rows", () => {
  const s = M.empty();
  M.paint(s, [0, 16], [4, 12], 1);
  assert.deepEqual([s[0][16], s[2][14], s[4][12]], [1, 1, 1]);
  assert.equal(M.freq(5), M.freq(17) * 2);
  const samples = M.samples(s, 100, "sine", 4000);
  assert.equal(samples.length, 9600);
  assert.ok(samples.subarray(0, 400).some((v) => Math.abs(v) > 0.2));
  assert.ok(samples.subarray(2000).every((v) => v === 0));
  M.paint(s, [2, 14], [2, 14], 0);
  assert.equal(s[2][14], 0);
});
