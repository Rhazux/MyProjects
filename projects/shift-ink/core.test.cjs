const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("Strip rows preserve transparent pixels and frame order", () => {
  const a = Model.moth(0),
    b = Model.moth(1);
  const s = Model.strip([a, b]);
  assert.equal(s.length, 512);
  for (let y = 0; y < 16; y++) {
    assert.deepEqual(
      s.slice(y * 32, y * 32 + 16),
      a.slice(y * 16, y * 16 + 16),
    );
    assert.deepEqual(
      s.slice(y * 32 + 16, y * 32 + 32),
      b.slice(y * 16, y * 16 + 16),
    );
  }
  assert.equal(s[0], 0);
});
