const Model = (() => {
  const sizes = [12, 18, 24, 36],
    pitch = 1.85;
  const start = () => [
    { x: 267, y: 224, teeth: 24, ratio: 1, offset: 0, parent: -1 },
  ];
  function proposal(gears, parent, teeth, bearing) {
    const p = gears[parent],
      a = (bearing * Math.PI) / 180,
      dist = (p.teeth + teeth) * pitch;
    const x = p.x + dist * Math.cos(a),
      y = p.y + dist * Math.sin(a);
    const ratio = (-p.ratio * p.teeth) / teeth;
    // Interleave root and tip at the contact point; offset uses the parent's rest orientation.
    const offset = a + Math.PI + (p.teeth * (a - p.offset) - Math.PI) / teeth;
    return { x, y, teeth, ratio, offset, parent };
  }
  function add(gears, parent, teeth, bearing) {
    if (!gears[parent] || !sizes.includes(teeth) || !Number.isFinite(bearing))
      return { error: "Choose a wheel and tooth count." };
    if (gears.length >= 12) return { error: "The bed holds twelve wheels." };
    const g = proposal(gears, parent, teeth, bearing),
      r = teeth * pitch + 4;
    if (g.x - r < 26 || g.x + r > 734 || g.y - r < 30 || g.y + r > 408)
      return { error: "The wheel extends beyond the bed." };
    const close = gears.some(
      (other, i) =>
        i !== parent &&
        Math.hypot(g.x - other.x, g.y - other.y) <
          (g.teeth + other.teeth) * pitch + 3,
    );
    if (close)
      return {
        error:
          "That wheel interferes with another gear. Try a different bearing.",
      };
    return { gears: [...gears, g] };
  }
  function example() {
    let g = start();
    for (const [p, n, a] of [
      [0, 36, 0],
      [1, 12, -60],
      [0, 18, 210],
    ])
      g = add(g, p, n, a).gears;
    return g;
  }
  function toothPath(teeth) {
    const r = teeth * pitch,
      points = [];
    for (let i = 0; i < teeth; i++)
      for (const [off, rad] of [
        [-0.5, r - 3],
        [-0.27, r - 3],
        [-0.18, r + 3.1],
        [0.18, r + 3.1],
        [0.27, r - 3],
        [0.5, r - 3],
      ]) {
        const a = ((i + off) * 2 * Math.PI) / teeth;
        points.push(
          (Math.cos(a) * rad).toFixed(2) + " " + (Math.sin(a) * rad).toFixed(2),
        );
      }
    return "M" + points.join("L") + "Z";
  }
  return { start, proposal, add, example, toothPath, pitch };
})();
if (typeof module !== "undefined") module.exports = Model;
