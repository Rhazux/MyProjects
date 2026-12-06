const test = require("node:test");
const assert = require("node:assert/strict");
const Model = require("./core.js");
test("The four watches require different inferred transformations", () => {
  assert.deepEqual(
    Model.watches.map((w, i) => Model.code(i, ...w.target)),
    ["...", "-...", "---.", "...-..."],
  );
  assert.equal(Model.code(3, 3, 0), "...-.");
  assert.equal(Model.code(2, 2, 0), "..-");
});
