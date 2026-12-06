const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("legal moves honor board bounds, stones and past visits", () => {
  const p = [0],
    s = new Set();
  assert.deepEqual(M.legal(p, s), [8, 13]);
  s.add(8);
  assert.strictEqual(M.ride(p, s, 8), p);
  const next = M.ride(p, s, 13);
  assert.deepEqual(next, [0, 13]);
  assert.ok(!M.legal(next, s).includes(0));
  assert.equal(M.knight(5, 6), false);
});
test("both planting plans allow an opening", () => {
  for (const n of ["courtyard", "orchard"]) {
    const b = M.plan(n);
    assert.ok(M.legal(b.path, b.stones).length);
    const tour = M.exampleTours[n];
    assert.equal(tour[0], b.path[0]);
    let trail = b.path;
    for (const to of tour.slice(1)) {
      const next = M.ride(trail, b.stones, to);
      assert.notStrictEqual(next, trail);
      trail = next;
    }
    assert.equal(trail.length, 36 - b.stones.size);
    assert.equal(new Set(trail).size, trail.length);
  }
});
