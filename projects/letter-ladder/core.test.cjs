const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("cold tickets reach warm in four one-letter exchanges", () => {
  const p = M.shortest("COLD", "WARM");
  assert.equal(p.length, 5);
  let r = [p[0]];
  for (const w of p.slice(1)) r = M.step(r, w);
  assert.deepEqual(r, p);
  assert.strictEqual(M.step(r, "COLD"), r);
  assert.deepEqual(M.shortest("XXXX", "WARM"), []);
});
