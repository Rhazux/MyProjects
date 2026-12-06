const test = require("node:test"),
  assert = require("node:assert/strict"),
  m = require("./core.js");
test("Opposing handles send the kite in opposite directions and keep it inside the flight window", () => {
  const run = (v) => {
    let p = m.initial();
    for (let i = 0; i < 120; i++) p = m.advance(p, 0.01, v, "sea");
    return p;
  };
  assert.ok(run(-1).x < run(1).x);
  let p = m.initial();
  for (let i = 0; i < 2500; i++) {
    p = m.advance(p, 0.01, 0.5, "gust");
    assert.ok(Math.hypot((p.x - 360) / 310, (p.y - 196) / 153) <= 1.00001);
  }
});
