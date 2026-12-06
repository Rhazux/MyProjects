const t = require("node:test"),
  a = require("node:assert/strict"),
  m = require("./core.js");
t("Real rays converge at the conjugate plane and invert the object", () => {
  const r = m.optics(45, 1.5, 90, 90);
  a.equal(r.q, 90);
  a.equal(r.blur, 0);
  a.equal(r.magnification, -1);
  for (const h of [-20, 0, 20])
    a.ok(Math.abs(m.atScreen(h, 16, 90, 90, r.f) + 16) < 1e-8);
  a.ok(m.target(m.optics(80, 1.5, 60, 60)).error);
});
