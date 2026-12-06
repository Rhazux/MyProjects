const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("The sampled column fills the next unexposed film position in reverse travel", () => {
  const film = new Uint8ClampedArray(24);
  M.expose(
    Uint8ClampedArray.from([4, 5, 6, 7, 16, 17, 18, 19]),
    film,
    3,
    0,
    -1,
  );
  assert.deepEqual([...film.slice(8, 12)], [4, 5, 6, 7]);
  assert.deepEqual([...film.slice(20, 24)], [16, 17, 18, 19]);
  assert.equal(M.destination(3, 3, 1), -1);
});
