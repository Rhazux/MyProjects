const t = require("node:test"),
  a = require("node:assert/strict"),
  m = require("./core.js");
t(
  "Meshed tooth counts determine velocity and overlapping siblings cannot mount",
  () => {
    const s = m.start(),
      r = m.add(s, 0, 12, 0);
    a.equal(r.gears[1].ratio, -2);
    a.ok(m.add(r.gears, 0, 12, 0).error);
    a.equal(m.example().length, 4);
  },
);
