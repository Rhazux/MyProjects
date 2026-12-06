const Crossfold = (() => {
  // Coordinate keys contain one digit each for x, y and z.
  const levels = [
    { name: "Landing", cells: ["000", "100", "200", "201", "211"] },
    { name: "Corner stair", cells: ["000", "010", "020", "021", "121", "122"] },
    {
      name: "Bridge",
      cells: ["000", "001", "002", "102", "202", "201", "200", "210"],
    },
    {
      name: "Hidden corner",
      cells: ["000", "100", "010", "110", "001", "101", "011", "111"],
    },
    {
      name: "Offset tower",
      cells: ["020", "120", "121", "122", "222", "212", "202", "201"],
    },
  ];
  function project(cells) {
    const views = { front: new Set(), top: new Set(), right: new Set() };
    for (const key of cells) {
      const [x, y, z] = Array.from(key, Number);
      views.front.add((2 - z) * 3 + x);
      views.top.add((2 - y) * 3 + x);
      views.right.add((2 - z) * 3 + y);
    }
    return views;
  }
  function matches(actual, target) {
    return Object.keys(target).every(
      (view) =>
        target[view].size === actual[view].size &&
        [...target[view]].every((cell) => actual[view].has(cell)),
    );
  }
  class Puzzle {
    constructor(index = 0) {
      this.index = index;
      this.reset();
    }
    reset() {
      this.cells = new Set();
      this.history = [];
      this.finished = false;
      this.target = project(levels[this.index].cells);
    }
    toggle(key) {
      if (!/^[012]{3}$/.test(key) || this.finished) return;
      if (this.cells.has(key)) this.cells.delete(key);
      else this.cells.add(key);
      this.history.push(key);
    }
    undo() {
      if (!this.history.length || this.finished) return;
      const key = this.history.pop();
      if (this.cells.has(key)) this.cells.delete(key);
      else this.cells.add(key);
    }
    get solved() {
      return matches(project(this.cells), this.target);
    }
    advance() {
      if (!this.solved || this.finished) return;
      if (this.index === levels.length - 1) this.finished = true;
      else {
        this.index++;
        this.reset();
      }
    }
  }
  return { levels, project, matches, Puzzle };
})();
if (typeof module !== "undefined") module.exports = Crossfold;
