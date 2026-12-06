const Kirigami = (() => {
  const radius = 164,
    limit = 16;
  const example = () => [
    { type: "petal", pos: 20, depth: 65 },
    { type: "kite", pos: 42, depth: 76, edge: "right" },
    { type: "petal", pos: 63, depth: 81 },
    { type: "steps", pos: 83, depth: 56 },
  ];
  function notch(cut, order) {
    const y = (-radius * cut.pos) / 100;
    const available = Math.abs(y) * Math.tan(Math.PI / order);
    const d = Math.min((available * cut.depth) / 100, 36),
      h = Math.min(13, Math.max(3, Math.abs(y) * 0.13));
    const a = -1;
    if (cut.type === "petal")
      return (
        "M " +
        a +
        " " +
        (y - h) +
        " Q " +
        d * 1.65 +
        " " +
        (y - h / 3) +
        " " +
        d * 0.7 +
        " " +
        (y + h * 0.35) +
        " Q " +
        d * 0.45 +
        " " +
        (y + h) +
        " " +
        a +
        " " +
        (y + h) +
        " Z"
      );
    if (cut.type === "steps")
      return (
        "M " +
        a +
        " " +
        (y - h) +
        " H " +
        d * 0.45 +
        " V " +
        (y - h * 0.35) +
        " H " +
        d +
        " V " +
        (y + h * 0.4) +
        " H " +
        d * 0.48 +
        " V " +
        (y + h) +
        " H " +
        a +
        " Z"
      );
    return (
      "M " +
      a +
      " " +
      (y - h) +
      " L " +
      d +
      " " +
      y +
      " L " +
      a +
      " " +
      (y + h) +
      " Z"
    );
  }
  function perimeter(order, trim, full) {
    const halfTurn = Math.PI / order;
    const steps = full ? 32 * order : 16;
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / 16,
        angle = t * halfTurn;
      const half = t % 2,
        position = half <= 1 ? half : 2 - half;
      let fraction = 1;
      if (trim === "petal")
        fraction = 0.68 + 0.32 * Math.cos((position * Math.PI) / 2);
      if (trim === "crown") {
        const profile = [1, 0.79, 0.88, 0.66, 0.72];
        const interval = Math.min(3, Math.floor(position * 4));
        const blend = position * 4 - interval;
        fraction =
          profile[interval] * (1 - blend) + profile[interval + 1] * blend;
      }
      const reach = radius * fraction;
      points.push(
        (Math.sin(angle) * reach).toFixed(2) +
          " " +
          (-Math.cos(angle) * reach).toFixed(2),
      );
    }
    return (full ? "M " : "M0 0 L ") + points.join(" L ") + " Z";
  }
  function turns(order) {
    const out = [];
    for (let i = 0; i < order; i++) {
      out.push([(360 * i) / order, 1], [(360 * i) / order, -1]);
    }
    return out;
  }
  function add(cuts, cut) {
    if (cuts.length >= limit)
      return { cuts, error: "This sheet already has sixteen snips." };
    if (
      cuts.some(
        (c) =>
          (c.edge || "left") === (cut.edge || "left") &&
          Math.abs(c.pos - cut.pos) < 5,
      )
    )
      return {
        cuts,
        error: "Leave five percentage points between snip centres.",
      };
    return { cuts: [...cuts, cut] };
  }
  return { radius, limit, notch, turns, perimeter, add, example };
})();
if (typeof module !== "undefined") module.exports = Kirigami;
