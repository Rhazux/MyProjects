const t = require("node:test"),
  a = require("node:assert/strict"),
  m = require("./core.js");
t("Glass takes stock between distinct pegs and smooths actual bends", () => {
  const p = [0, 1, 9];
  a.equal(m.length(p), 153);
  a.match(m.path(p, 10), /Q/);
  a.ok(m.append(p, 9).error);
  a.equal(m.append(p, 10).value.length, 4);
});
