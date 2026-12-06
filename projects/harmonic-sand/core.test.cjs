const t = require("node:test"),
  a = require("node:assert/strict"),
  m = require("./core.js");
t("Seeded grains reach low-amplitude lines and remain on the plate", () => {
  const g = m.seed(100, 731),
    settled = g.map((p) => m.settle(p, 3, 5, 0.8));
  a.ok(m.energy(settled, 3, 5, 0.8) < m.energy(g, 3, 5, 0.8) * 0.04);
  a.deepEqual(g, m.seed(100, 731));
  a.equal(m.field(0.2, 0.7, 2, 2, 1), 0);
});
