const t = require("node:test"),
  a = require("node:assert/strict"),
  m = require("./core.js");
t("One eighth turn advances one slot, custom poses follow the drum", () => {
  const s = m.replace(m.cycle, 2, 7);
  a.equal(m.sample(0.25, s).phase, 7);
  a.equal(m.sample(-0.125, s).frame, 7);
  a.equal(m.sample(1, s).frame, 0);
  a.equal(m.cycle[2], 2);
});
