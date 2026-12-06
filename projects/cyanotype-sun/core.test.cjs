const test = require("node:test"),
  a = require("node:assert/strict"),
  s = require("./core.js");
test("uncovered paper accumulates light across exposures; a shifted mask preserves a ghost", () => {
  const dose = new Float32Array(2);
  s.accumulate(dose, [0, 0, 0, 255, 0, 0, 0, 0], 4);
  s.accumulate(dose, [0, 0, 0, 0, 0, 0, 0, 255], 2);
  a.deepEqual([...dose], [2, 4]);
  a.ok(s.tone(4)[0] < s.tone(2)[0]);
});
test("fully shielded paper washes to warm white", () =>
  a.deepEqual(s.tone(0), [246, 239, 210]));
