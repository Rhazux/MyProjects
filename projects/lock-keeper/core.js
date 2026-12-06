const Model = (() => {
  function start(direction) {
    return {
      level: direction === "up" ? 0 : 1,
      open: null,
      boat: direction === "up" ? 0 : 2,
      goal: direction === "up" ? 2 : 0,
    };
  }
  function action(s, key) {
    const next = { ...s };
    if (key === "low" || key === "high") {
      if (s.open === key) {
        next.open = null;
        return next;
      }
      if (s.open) throw Error("Close the opposite gate first.");
      if (s.level !== (key === "low" ? 0 : 1))
        throw Error("Equalise the chamber with this reach first.");
      next.open = key;
      return next;
    }
    if (key === "fill" || key === "drain") {
      if (s.open) throw Error("Close both gates before changing the level.");
      const level = key === "fill" ? 1 : 0;
      if (level === s.level)
        throw Error("The chamber already matches this reach.");
      next.level = level;
      return next;
    }
    if (key === "sail") {
      if (!s.open) throw Error("Open a level gate to give the boat a passage.");
      const outer = s.open === "low" ? 0 : 2;
      if (s.boat === 1) next.boat = outer;
      else if (s.boat === outer) next.boat = 1;
      else throw Error("The open gate is on the other side of the chamber.");
      return next;
    }
    throw Error("Unknown gatehouse action.");
  }
  return { start, action };
})();
if (typeof module !== "undefined") module.exports = Model;
