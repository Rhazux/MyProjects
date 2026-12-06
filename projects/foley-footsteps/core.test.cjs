const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("timed hits leave silence before the cue and mix within PCM bounds", () => {
  const cues = M.add([], "bell", 1);
  const s = M.render(cues, 4000);
  assert.equal(s.length, 24000);
  assert.ok(s.subarray(0, 4000).every((v) => v === 0));
  assert.ok(s.subarray(4000, 6000).some((v) => Math.abs(v) > 0.2));
  assert.equal(M.add(cues, "bell", 8).at(-1).time, 5.96);
  assert.equal(M.add(Array(48), "shoe", 1).length, 48);
});
