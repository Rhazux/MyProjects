const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("The uncoupled rack returns after one reunion, and a coupled pull excites a neighbour", () => {
  const a = Array(9).fill(20);
  const f = m.perform(a, "wave", 0);
  f.at(-1).forEach((n) =>
    assert.ok(Math.abs(n - (20 * Math.PI) / 180) < 0.013),
  );
  const solitary = [20, 0, 0, 0, 0, 0, 0, 0, 0];
  assert.ok(
    m.perform(solitary, "pairs", 8).some((v) => Math.abs(v[1]) > 0.015),
  );
});
