const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("Branching restores the turtle's position and generation zero keeps the seed", () => {
  const spec = { seed: "F", F: "F[+F]F", X: "", angle: 90, depth: 1 },
    r = m.grow(spec);
  assert.equal(r.segments.length, 3);
  assert.ok(Math.abs(r.segments[2].ny + 2) < 1e-8);
  assert.equal(m.grow({ ...spec, depth: 0 }).segments.length, 1);
  assert.throws(() => m.grow({ ...spec, F: "F]" }));
  assert.throws(() => m.grow({ ...spec, F: "FFFFFFFFFF", depth: 6 }), /29,000/);
});
