const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("each nibble survives every single flag error", () => {
  for (let n = 0; n < 16; n++) {
    const row = M.encode(n);
    assert.equal(M.syndrome(row), 0);
    for (let i = 0; i < 7; i++) {
      const bad = [...row];
      bad[i] ^= 1;
      assert.equal(M.syndrome(bad), i + 1);
      assert.deepEqual(M.fix(bad), row);
      assert.equal(M.read(M.fix(bad)), n);
    }
  }
});
test("printable ASCII round trips as two protected nibbles", () => {
  for (let c = 32; c < 127; c++) assert.equal(M.decode(M.packet(c)), c);
});
