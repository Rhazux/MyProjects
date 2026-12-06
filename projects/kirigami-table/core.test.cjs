const t = require("node:test"),
  a = require("node:assert/strict"),
  k = require("./core.js");
t("six folds produce six mirrored pairs", () => {
  const v = k.turns(6);
  a.equal(v.length, 12);
  a.deepEqual(v.slice(0, 4), [
    [0, 1],
    [0, -1],
    [60, 1],
    [60, -1],
  ]);
});
t(
  "a nearby snip is recoverable and a different depth alters the geometry",
  () => {
    const start = [{ type: "kite", pos: 40, depth: 15 }],
      near = k.add(start, { type: "petal", pos: 41, depth: 30 });
    a.equal(near.cuts, start);
    a.match(near.error, /five/);
    a.notEqual(k.notch(start[0], 6), k.notch({ ...start[0], depth: 70 }, 6));
  },
);
