const t = require("node:test"),
  a = require("node:assert/strict"),
  m = require("./core.js");
t(
  "Guillotine cut conserves area with kerf and reserves a matching order",
  () => {
    const initial = m.initial(),
      s = m.split(initial, 1, "v", 36, 2).value;
    a.equal(s.loss, 144);
    a.equal(s.pieces[1].w, 82);
    a.equal(
      s.pieces.reduce((v, p) => v + p.w * p.h, s.loss),
      120 * 72,
    );
    a.equal(m.reserve(s, 2).value.pieces[0].order, 0);
    a.ok(m.split(initial, 1, "v", 118, 2).error);
  },
);
