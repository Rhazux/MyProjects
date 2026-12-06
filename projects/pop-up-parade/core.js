"use strict";
const Model = (() => {
  function linkage(angle, reach) {
    const half = (Math.max(0, Math.min(180, angle)) * Math.PI) / 360;
    const anchorReach = reach * 0.68,
      side = anchorReach * Math.sin(half),
      height = anchorReach * Math.cos(half);
    const rise = Math.sqrt(Math.max(0, reach * reach - side * side));
    return { a: [-side, height], b: [side, height], ridge: [0, height + rise] };
  }
  function project(x, y, z) {
    return [92 + x * 0.92 + y * 0.55, 377 - x * 0.2 + y * 0.39 - z * 0.98];
  }
  function slots(count) {
    return Array.from(
      { length: count },
      (_, i) => 90 + (i + 0.5) * (560 / count),
    );
  }
  return { linkage, project, slots };
})();
if (typeof module !== "undefined") module.exports = Model;
