const test = require("node:test"),
  assert = require("node:assert/strict");
const {
  example,
  valid,
  advance,
  initialState,
  removePassage,
} = require("./core.js");
test("the locked postbox needs the key, all three endings are reachable, and pruning removes dangling choices", () => {
  const b = example(),
    s = initialState(b);
  assert.ok(valid(b));
  assert.equal(advance(b, s, 1), null);
  const willow = advance(b, s, 0);
  assert.equal(advance(b, advance(b, willow, 0), 1).id, "d");
  assert.equal(advance(b, s, 2).id, "c");
  assert.equal(advance(b, willow, 1).id, "e");
  assert.equal(removePassage(b, "a"), false);
  assert.ok(removePassage(b, "b"));
  assert.ok(valid(b));
  b.nodes[0].choices[0].to = "missing";
  assert.equal(valid(b), false);
});
