const test = require("node:test");
const assert = require("node:assert/strict");
const { project, levels, Puzzle } = require("./core.js");
test("The near upper voxel appears on the left of the right-hand drawing", () => {
  const views = project(["002", "210"]);
  assert.deepEqual(views.front, new Set([0, 8]));
  assert.deepEqual(views.top, new Set([6, 5]));
  assert.deepEqual(views.right, new Set([0, 7]));
});
test("A hidden corner can be absent, undone or replaced", () => {
  const game = new Puzzle(3);
  levels[3].cells.forEach((key) => game.toggle(key));
  game.toggle("111");
  assert.ok(game.solved);
  game.undo();
  assert.ok(game.solved);
  assert.equal(game.cells.size, 8);
  game.reset();
  assert.equal(game.cells.size, 0);
  assert.ok(!game.solved);
});
test("Every drawing is solvable through moves and the final one can be replayed", () => {
  const game = new Puzzle();
  for (let i = 0; i < levels.length; i++) {
    game.advance();
    assert.equal(game.index, i);
    levels[i].cells.forEach((key) => game.toggle(key));
    assert.ok(game.solved);
    game.advance();
  }
  assert.ok(game.finished);
  game.reset();
  assert.ok(!game.finished);
  assert.equal(game.index, 4);
});
