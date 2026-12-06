const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("stencil rays hit the first room surface and reassemble from their design eye", () => {
  const eye = [0.3, 0.1];
  for (const [u, v, f] of [
    [0, 0, "back"],
    [1, 0, "right"],
    [-1, 0, "left"],
    [0, -1, "floor"],
    [0, 1, "ceiling"],
  ]) {
    const hit = M.cast(eye, u, v);
    assert.equal(hit.face, f);
    const p = M.view(eye, hit.p);
    assert.ok(Math.abs(u - p[0]) < 1e-10 && Math.abs(v - p[1]) < 1e-10);
  }
  assert.notDeepEqual(M.view([1, 0], M.cast(eye, 1, 0).p), [1, 0]);
});
