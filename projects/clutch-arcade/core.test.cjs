const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("Neutral decouples the driven wheels and a loaded clutch can stall", () => {
  let s = M.fresh();
  M.advance(s, 0.8, 1, 0, 2);
  assert.equal(s.speed, 0);
  assert.ok(s.rpm > 3000);
  s = M.fresh();
  M.advance(s, 0, 1, 1, 1);
  assert.equal(s.stalled, true);
});
test("Partly engaging in first gear moves the car", () => {
  const s = M.fresh();
  M.advance(s, 0.5, 0.5, 1, 2);
  assert.ok(s.metres > 1);
  assert.equal(s.stalled, false);
});
