const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("film relaxation decreases length for every topology", () => {
  for (const t of [0, 1, 2]) {
    let j = M.initial(M.start, t),
      l = M.length(M.start, j, t);
    for (let n = 0; n < 60; n++) {
      j = M.step(M.start, j, t);
      const next = M.length(M.start, j, t);
      assert(next <= l + 1e-8);
      l = next;
    }
    assert.equal(M.edges(M.start, j, t).length, 5);
  }
});
test("coincident pins stay finite", () => {
  const p = Array(4).fill([25, 25]),
    j = M.step(
      p,
      [
        [25, 25],
        [25, 25],
      ],
      1,
    );
  assert(Number.isFinite(M.length(p, j, 1)));
});
