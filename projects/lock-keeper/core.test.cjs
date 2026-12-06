const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("Both passages require matching levels and a closed chamber before filling", () => {
  for (const [dir, first, water, end] of [
    ["up", "low", "fill", "high"],
    ["down", "high", "drain", "low"],
  ]) {
    let s = m.start(dir);
    assert.throws(() => m.action(s, end));
    for (const key of [first, "sail", first, water, end, "sail"])
      s = m.action(s, key);
    assert.equal(s.boat, s.goal);
  }
  assert.throws(() => m.action(m.action(m.start("up"), "low"), "fill"));
});
