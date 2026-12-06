const Model = (() => {
  const n = 5,
    presets = {
      tulip: ["10101", "11111", "01110", "00100", "01100"],
      sloop: ["00100", "01100", "10110", "11111", "01110"],
      blank: Array(5).fill("00000"),
    };
  function runs(line) {
    const out = [];
    let len = 0;
    for (const bit of [...line, 0]) {
      if (Number(bit) === 1) len++;
      else if (len) {
        out.push(len);
        len = 0;
      }
    }
    return out;
  }
  function clues(grid) {
    return {
      rows: Array.from({ length: n }, (_, i) =>
        runs(grid.slice(i * n, i * n + n)),
      ),
      cols: Array.from({ length: n }, (_, x) =>
        runs(grid.filter((_, i) => i % n === x)),
      ),
    };
  }
  const equal = (a, b) => a.join(",") === b.join(",");
  function matches(grid, answer) {
    const got = clues(grid);
    return {
      rows: got.rows.map((v, i) => equal(v, answer.rows[i])),
      cols: got.cols.map((v, i) => equal(v, answer.cols[i])),
    };
  }
  function preset(key) {
    return presets[key].join("").split("").map(Number);
  }
  return { runs, clues, matches, preset };
})();
if (typeof module !== "undefined") module.exports = Model;
