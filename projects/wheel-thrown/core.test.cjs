const test = require("node:test"),
  assert = require("node:assert/strict"),
  w = require("./core.js");
test("station edits respect the physical stops and preserve other rings", () => {
  const edited = w.change(w.forms.jar, 3, 200);
  assert.equal(edited[3], 140);
  assert.equal(w.forms.jar[3], 119);
  assert.equal(w.radiusAt(edited, 0.5), 140);
  assert.equal(w.radiusAt(edited, 1), edited[6]);
});
test("a straight 55 mm radius vessel has a 50 mm inner radius", () => {
  assert.ok(
    Math.abs(w.volume(Array(7).fill(55)) - (Math.PI * 50 ** 2 * 246) / 1e6) <
      1e-8,
  );
});

test("interpolated clay stays between adjacent rings", () => {
  const shape = [14, 140, 130, 22, 22, 128, 14];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j <= 32; j++) {
      const r = w.radiusAt(shape, (i + j / 32) / 6);
      assert.ok(
        r >= Math.min(shape[i], shape[i + 1]) - 1e-8 &&
          r <= Math.max(shape[i], shape[i + 1]) + 1e-8,
      );
    }
});
