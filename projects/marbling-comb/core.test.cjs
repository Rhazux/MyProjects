const t = require("node:test"),
  a = require("node:assert/strict"),
  m = require("./core.js");
t("a second drop physically displaces earlier ink into a ring", () => {
  const ops = m.prepare([m.drop(80, 90, 20, 1), m.drop(80, 90, 10, 2)]);
  a.equal(m.sample(ops, 80, 90), 2);
  a.equal(m.sample(ops, 94, 90), 1);
  a.equal(m.sample(ops, 104, 90), 0);
});
t("history stops at its capacity and the demonstration leaves room", () => {
  const full = Array(m.limit).fill(m.drop(1, 1, 2, 3));
  a.equal(m.append(full, full[0]), full);
  a.ok(m.example().length < m.limit);
});
