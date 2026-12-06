const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("proposal exchanges finish stable; trading two partners exposes a blocking pair", () => {
  const p = M.defaults();
  let s = M.initial(),
    next;
  while ((next = M.advance(p, s))) s = next.state;
  assert.deepEqual(s.held, [1, 0, 2]);
  assert.equal(M.blocking(p, s.held).length, 0);
  assert.ok(M.blocking(p, [0, 1, 2]).length);
  assert.ok(s.count <= 9);
  p.stalls[0] = [0, 1, 2];
  s = M.initial();
  while ((next = M.advance(p, s))) s = next.state;
  assert.equal(s.held[0], 0);
  assert.deepEqual(M.shift([1, 0, 2], 0, -1), [1, 0, 2]);
});
