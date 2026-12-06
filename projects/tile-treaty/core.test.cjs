const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("./core.js");

test("contract propagation restricts neighbors, detects opposing declarations, and completion preserves fixed blocks", () => {
  const board = Array(25).fill(null);
  board[12] = 2;
  let d = M.propagate(M.library, board);
  assert.ok(d.domains[13].every((t) => M.library[t] & 8));
  board[13] = 0;
  assert.ok(M.propagate(M.library, board).conflict.length);
  assert.equal(M.complete(M.library, board), null);
  board[13] = null;
  const result = M.complete(M.library, board);
  assert.equal(result[12], 2);
  assert.equal(M.propagate(M.library, result).conflict.length, 0);
  assert.equal(M.adjacent(4, 1), -1);
  assert.equal(M.complete(M.library, Array(25).fill(null), { left: 1 }), null);
});
