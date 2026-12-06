const test = require("node:test"),
  assert = require("node:assert/strict");
const { shapes, validate, rotate, solve, trace, inside } = require("./core.js");
test("valid foil sends inlet smoke past the model and rejects a crossing outline", () => {
  assert.ok(validate(shapes.Airfoil));
  assert.equal(
    validate([
      [50, 40],
      [300, 250],
      [50, 250],
      [300, 40],
    ]),
    false,
  );
  const field = solve(rotate(shapes.Airfoil, 9)),
    points = trace(field, 2, 70);
  assert.ok(points.at(-1)[0] > 635);
  assert.ok(points.every((p) => !inside(p, field.poly)));
  assert.equal(trace(field, 300, 170).length, 0);
});
