const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  d = require("./core.js");
test("a fork fans out once, a gap stops it, a bridge reaches the last two", () => {
  const s = d.fork(),
    a = d.waves(s, "1,3").flat();
  assert.equal(a.length, 11);
  s.push({ x: 8, y: 5, dir: 0 });
  assert.equal(d.waves(s, "1,3").flat().length, 14);
  assert.deepEqual(d.waves(s, "0,0"), []);
});
