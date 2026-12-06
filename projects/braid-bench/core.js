const Model = (() => {
  const colors = [
    "#efad62",
    "#79c5b7",
    "#dd7898",
    "#f3dfb2",
    "#a18bd4",
    "#e88b78",
    "#80b9df",
  ];
  function weave(count, moves) {
    const order = Array.from({ length: count }, (_, index) => index);
    const rows = moves.map(({ left, top }) => {
      if (
        !Number.isInteger(left) ||
        left < 0 ||
        left + 1 >= count ||
        ![0, 1].includes(top)
      )
        throw Error("Cross two adjacent bobbins.");
      const before = order.slice();
      [order[left], order[left + 1]] = [order[left + 1], order[left]];
      return { before, after: order.slice(), upper: before[left + top] };
    });
    return { rows, order };
  }
  function example(count) {
    const moves = [];
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < count - 1; i++)
        moves.push({ left: pass % 2 ? count - 2 - i : i, top: i % 2 });
    }
    return moves;
  }
  return { weave, example, colors };
})();
if (typeof module !== "undefined") module.exports = Model;
