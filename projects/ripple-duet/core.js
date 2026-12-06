const Model = (() => {
  function component(distance, wave, phase, front) {
    if (distance > front) return 0;
    const edge = Math.min(1, (front - distance) / 14);
    return (
      (Math.cos(((distance - front) * 2 * Math.PI) / wave + phase) * edge) /
      (1 + distance / 460)
    );
  }
  function height(x, y, points, wave, phase, front) {
    return points.reduce(
      (v, p, i) =>
        v + component(Math.hypot(x - p.x, y - p.y), wave, i ? phase : 0, front),
      0,
    );
  }
  return { component, height };
})();
if (typeof module !== "undefined") module.exports = Model;
