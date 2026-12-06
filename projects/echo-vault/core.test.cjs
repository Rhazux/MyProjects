const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("The north mirror has the specular midpoint; fabric attenuates without changing time", () => {
  const a = m.paths([2, 2], [8, 2], Array(4).fill("Tile")),
    b = m.paths([2, 2], [8, 2], Array(4).fill("Curtain"));
  assert.equal(a[0].distance, 6);
  assert.deepEqual(a[1].bounce, [5, 0]);
  assert.equal(a[1].ms, b[1].ms);
  assert.ok(b[1].gain < a[1].gain);
  const c = m.paths([4, 3], [4, 3], Array(4).fill("Tile"));
  assert.equal(c[0].ms, 0);
  assert.equal(c[0].pan, 0);
});
