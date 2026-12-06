const t = require("node:test"),
  a = require("node:assert/strict"),
  m = require("./core.js");
t("Die must fit the blank and records the actual pressure and angle", () => {
  const s = m.sample();
  a.equal(m.stamp(s, "Star", 80, 80, 0, 1), null);
  const r = m.stamp(s, "Star", 0, 0, -15, 3);
  a.equal(r.length, 9);
  a.equal(r.at(-1).angle, 345);
  a.equal(r.at(-1).force, 3);
  a.equal(s.length, 8);
});
