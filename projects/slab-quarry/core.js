const Model = (() => {
  function initial() {
    return {
      pieces: [{ id: 1, x: 0, y: 0, w: 120, h: 72, order: null }],
      orders: [
        { w: 36, h: 72 },
        { w: 50, h: 30 },
      ],
      loss: 0,
      next: 2,
      log: [],
    };
  }
  function split(state, id, axis, position, kerf) {
    const p = state.pieces.find((v) => v.id === id);
    if (!p || p.order !== null) return { error: "Choose an unreserved piece." };
    const length = axis === "v" ? p.w : p.h;
    if (
      !["v", "h"].includes(axis) ||
      !Number.isInteger(kerf) ||
      kerf < 1 ||
      kerf > 3 ||
      !Number.isInteger(position) ||
      position < 1 ||
      position + kerf >= length
    )
      return { error: "Leave stone on both sides of the kerf." };
    if (state.pieces.length >= 48)
      return { error: "The table holds 48 pieces." };
    const a = { ...p, id: state.next },
      b = { ...p, id: state.next + 1 },
      key = axis === "v" ? "w" : "h",
      point = axis === "v" ? "x" : "y";
    a[key] = position;
    b[key] = length - position - kerf;
    b[point] += position + kerf;
    return {
      value: {
        ...state,
        next: state.next + 2,
        pieces: state.pieces.flatMap((v) => (v.id === id ? [a, b] : [v])),
        loss: state.loss + kerf * (axis === "v" ? p.h : p.w),
        log: [
          ...state.log,
          { piece: id, axis, position, kerf, children: [a.id, b.id] },
        ],
      },
    };
  }
  function reserve(state, id) {
    const p = state.pieces.find((v) => v.id === id);
    if (!p || p.order !== null) return { error: "Choose an unreserved piece." };
    const idx = state.orders.findIndex(
      (o, i) =>
        !state.pieces.some((v) => v.order === i) &&
        ((o.w === p.w && o.h === p.h) || (o.h === p.w && o.w === p.h)),
    );
    if (idx < 0) return { error: "No open order matches this piece." };
    return {
      value: {
        ...state,
        pieces: state.pieces.map((v) =>
          v.id === id ? { ...v, order: idx } : v,
        ),
      },
    };
  }
  return { initial, split, reserve };
})();
if (typeof module !== "undefined") module.exports = Model;
