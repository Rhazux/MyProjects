const Model = (() => {
  const fresh = () => ({
    left: 61,
    right: 7,
    fill: 0,
    priming: false,
    air: 0,
    travel: 0,
  });
  function rate(s, outlet) {
    return s.fill < 1 || s.left <= 8 || s.right >= 75
      ? 0
      : 1.75 * Math.sqrt(Math.max(0, s.left - Math.max(s.right, outlet)));
  }
  function advance(s, outlet, dt) {
    if (s.priming) {
      s.fill = Math.min(1, s.fill + dt * 1.35);
      if (s.fill === 1) s.priming = false;
    }
    const head = Math.max(0, s.left - Math.max(s.right, outlet));
    const moved = Math.min(
      rate(s, outlet) * dt,
      head / 2,
      Math.max(0, s.left - 8),
      Math.max(0, 75 - s.right),
    );
    s.left -= moved;
    s.right += moved;
    s.travel += moved;
    s.air = Math.max(0, s.air - dt * 0.3);
    return moved;
  }
  function vent(s) {
    s.fill = 0;
    s.priming = false;
    s.air = 1;
  }
  return { fresh, rate, advance, vent };
})();
if (typeof module !== "undefined") module.exports = Model;
