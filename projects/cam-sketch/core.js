const Model = (function () {
  const presets = [
    [0, 2, 8, 12, 8, 2, 0, 0],
    [0, 8, 12, 4, 0, 8, 12, 4],
    [0, 0, 10, 10, 10, 10, 0, 0],
  ];
  function lift(stations, degrees) {
    const angle = ((degrees % 360) + 360) % 360,
      slot = Math.floor(angle / 45),
      t = (angle % 45) / 45,
      s = t * t * (3 - 2 * t);
    return stations[slot] + (stations[(slot + 1) % 8] - stations[slot]) * s;
  }
  function csv(s) {
    return (
      "angle_deg,lift_mm\n" +
      Array.from(
        { length: 360 },
        (_, i) => i + "," + lift(s, i).toFixed(3),
      ).join("\n") +
      "\n"
    );
  }
  return { presets, lift, csv };
})();
if (typeof module !== "undefined") module.exports = Model;
