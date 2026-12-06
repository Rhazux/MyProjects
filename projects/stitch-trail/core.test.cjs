const t = require("node:test"),
  a = require("node:assert/strict"),
  s = require("./core.js");
t(
  "a diameter spends exactly 226.2 mm and duplicate pins preserve thread",
  () => {
    const b = s.pins("ring"),
      one = s.wind(b, [], 0, "red").path,
      two = s.wind(b, one, 16, "red").path;
    a.ok(Math.abs(s.used(b, two) - 226.2) < 1e-8);
    a.equal(s.wind(b, two, 16, "red").path, two);
  },
);
t("a full spool cannot fund the twenty-first diameter", () => {
  const b = s.pins("ring");
  let p = [];
  for (let i = 0; i < 21; i++) p = s.wind(b, p, (i % 2) * 16, "red").path;
  a.equal(p.length, 21);
  a.match(s.wind(b, p, 16, "red").error, /run out/);
});
