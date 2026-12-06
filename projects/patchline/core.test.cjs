const test = require("node:test");
const assert = require("node:assert/strict");
const { desks, trace, classroom, connect, disconnect } = require("./core.js");
test("Desk B can move to a free port without disturbing either fixed run", () => {
  let leads = classroom();
  assert.deepEqual(trace(leads, desks[1]), ["Desk B / J02", "PP-02", "SW-07"]);
  leads = disconnect(leads, "PP-02");
  assert.deepEqual(trace(leads, desks[1]), [
    "Desk B / J02",
    "PP-02",
    "Open connection",
  ]);
  leads = connect(leads, "PP-02", "SW-04");
  assert.throws(() => connect(leads, "PP-02", "SW-02"), /occupied by PP-01/);
  assert.equal(trace(leads, desks[1])[2], "SW-04");
  assert.equal(trace(leads, desks[0])[2], "SW-02");
});
