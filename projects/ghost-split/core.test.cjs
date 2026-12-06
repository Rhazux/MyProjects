const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { example, parse, timeAt, split, range } = require("./core.js");
const [a, b] = ["a", "b"].map((id, i) => {
  const csv = fs.readFileSync(
    path.join(__dirname, "examples", "lap-" + id + ".csv"),
    "utf8",
  );
  assert.deepEqual(parse(csv), parse(example[i]));
  return parse(csv);
});
test("Equal-distance interpolation retains the lead change between samples", () => {
  assert.deepEqual(
    [200, 300, 400, 1000].map((x) => split(a, b, x)),
    [-1, 0, 1, 2],
  );
  assert.equal(timeAt(b, 350), 21.5);
  assert.deepEqual(
    range(a, [
      [10, 1],
      [500, 30],
    ]),
    [10, 500],
  );
  assert.throws(
    () =>
      range(a, [
        [1000, 0],
        [1500, 28],
      ]),
    /shared/,
  );
});
test("Malformed or non-increasing input reports the offending row", () => {
  for (const row of ["2,x", "1,3", "0,3", "2,1", "2,"]) {
    assert.throws(() => parse("distance_m,time_s\n1,1\n" + row), /Row 3/);
  }
});
