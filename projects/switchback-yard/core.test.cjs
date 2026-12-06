const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("The shortest path dispatches each manifest in full without modifying the source", () => {
  for (const t of ["BA", "BADC", "CEADB", "FBDACE"]) {
    const first = m.start(t),
      path = m.solve(first, t);
    const last = path.reduce((s, a) => m.move(s, t, a), first);
    assert.equal(last.out.join(""), t);
    assert.equal(first.out.length, 0);
    if (t === "BA") assert.equal(path.length, 4);
  }
  assert.throws(() => m.manifest("AAC"));
  assert.equal(m.manifest("b, a"), "BA");
});
