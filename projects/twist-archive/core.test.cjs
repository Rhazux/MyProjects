const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("each face recovers after four turns and an inverse restores a scramble", () => {
  const start = M.solved(),
    view = (c) => Object.keys(M.faces).map((f) => M.readFace(c, f));
  for (const f of Object.keys(M.faces)) {
    let c = start;
    for (let i = 0; i < 4; i++) c = M.move(c, f);
    assert.deepEqual(view(c), view(start));
  }
  let c = start;
  const seq = ["R", "U", "F"];
  for (const f of seq) c = M.move(c, f);
  assert.notDeepEqual(view(c), view(start));
  for (const f of seq.reverse()) c = M.move(c, f, -1);
  assert.deepEqual(view(c), view(start));
});
