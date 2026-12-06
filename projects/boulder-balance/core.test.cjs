const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("The load includes stones above each contact, and flipped offsets reverse", () => {
  const p = (x, k = "slate") => ({ x, kind: k, flip: false });
  assert.equal(m.inspect([p(350), p(360, "granite")]).failure, null);
  assert.equal(
    m.inspect([p(390), p(436), p(478, "granite"), p(500, "basalt")]).failure.i,
    0,
  );
  assert.ok(m.inspect([p(590)]).failure);
  assert.deepEqual(
    m.span({ ...p(350, "shell"), flip: true }, "base"),
    [306, 408],
  );
});
