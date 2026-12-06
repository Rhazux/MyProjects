const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("Both supplied tapes reach their exit with two stamps and no collisions", () => {
  m.examples.forEach((v, i) => {
    let s = m.start();
    for (const t of m.parse(v)) {
      s = m.advance(s, t, m.floors[i]);
      if (s.halt) break;
    }
    assert.equal(s.halt, "Delivery complete.");
    assert.equal(s.seals.length, 2);
  });
  assert.throws(() => m.parse("F*0"));
  assert.throws(() => m.parse("F*9 ".repeat(12)));
});
