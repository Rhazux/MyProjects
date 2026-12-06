const Model = (() => {
  function spinFromPull(dx, ms) {
    if (Math.abs(dx) < 9) return 0;
    return (
      Math.sign(dx) *
      Math.min(
        96,
        Math.max(14, (Math.abs(dx) / Math.max(0.06, ms / 1000)) * 0.14),
      )
    );
  }
  function advance(s, dt) {
    if (!s.omega) return;
    s.spin = (s.spin + s.omega * dt) % (Math.PI * 2);
    s.azimuth += (42 / s.omega) * dt;
    s.omega *= Math.exp(-0.075 * dt);
    if (Math.abs(s.omega) < 6) s.omega = 0;
  }
  function axis(a, tilt) {
    const th = (tilt * Math.PI) / 180;
    return [
      Math.sin(th) * Math.cos(a),
      Math.cos(th),
      Math.sin(th) * Math.sin(a),
    ];
  }
  return { spinFromPull, advance, axis };
})();
if (typeof module !== "undefined") module.exports = Model;
