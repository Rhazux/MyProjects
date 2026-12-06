const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");
test("handoffs expose just one panel until the third pass; editing preserves other drawings", () => {
  const d = M.blank();
  const s = {
    points: [
      [0, 0],
      [1, 1],
    ],
  };
  M.append(d.parts[0], s);
  M.pass(d);
  assert.deepEqual(M.visible(d), [1]);
  M.pass(d);
  assert.deepEqual(M.visible(d), [2]);
  M.pass(d);
  assert.deepEqual(M.visible(d), [0, 1, 2]);
  assert.equal(d.parts[0].strokes[0], s);
});
