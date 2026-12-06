const Model = (() => {
  const dies = ["Wave", "Star", "Shell", "Leaf", "Orbit"];
  function allowed(x, y) {
    return Number.isFinite(x) && Number.isFinite(y) && Math.hypot(x, y) <= 100;
  }
  function stamp(marks, die, x, y, angle, force) {
    if (
      !dies.includes(die) ||
      !allowed(x, y) ||
      ![1, 2, 3].includes(force) ||
      !Number.isFinite(angle) ||
      marks.length >= 48
    )
      return null;
    return [...marks, { die, x, y, angle: ((angle % 360) + 360) % 360, force }];
  }
  function sample() {
    return Array.from({ length: 8 }, (_, i) => ({
      die: i % 2 ? "Shell" : "Wave",
      x: Math.round(75 * Math.cos((i * Math.PI) / 4)),
      y: Math.round(75 * Math.sin((i * Math.PI) / 4)),
      angle: i * 45 + 90,
      force: 2,
    }));
  }
  return { dies, allowed, stamp, sample };
})();
if (typeof module !== "undefined") module.exports = Model;
