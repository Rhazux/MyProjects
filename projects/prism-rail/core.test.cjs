const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("A ray exits a bounded bench and refracted channels separate", () => {
  const p = [
      { x: 243, y: 220, rot: 8 },
      { x: 462, y: 285, rot: -43 },
    ],
    a = m.trace(p, 0, 1.5),
    b = m.trace(p, 0, 1.55);
  assert.ok(a.events.includes("entry"));
  assert.ok(a.events.includes("exit"));
  assert.notDeepEqual(a.path.at(-1), b.path.at(-1));
  assert.deepEqual(m.sample(a.path, 0), a.path[0]);
  const u = m.snell([0.9, Math.sqrt(0.19)], [1, 0], 1.6);
  assert.ok(u.reflect);
});
