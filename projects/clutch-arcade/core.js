const Model = (() => {
  const ratios = [0, 3.8, 2.1, 1.35];
  const fresh = () => ({
    rpm: 960,
    speed: 0,
    metres: 0,
    phase: 0,
    wheel: 0,
    stalled: false,
  });
  function advance(s, gas, clutch, gear, seconds) {
    for (let t = 0; t < seconds; t += 0.01) {
      const dt = Math.min(0.01, seconds - t),
        ratio = ratios[gear],
        wheelRpm = s.speed * 68 * ratio,
        c = ratio ? clutch ** 1.5 : 0,
        slip = s.rpm - wheelRpm;
      const transmission = Math.max(-950, Math.min(2100, slip * 1.25)) * c;
      const torque = s.stalled ? 0 : (900 + gas * 4400 - s.rpm) * 1.8;
      s.rpm = Math.max(
        0,
        s.rpm +
          (torque - transmission * 2.7 - (s.stalled ? s.rpm * 4 : 0)) * dt,
      );
      s.speed = Math.max(
        0,
        s.speed + (transmission * ratio * 0.0022 - 0.12 * s.speed - 0.13) * dt,
      );
      if (!s.stalled && s.rpm < 625) {
        s.stalled = true;
      }
      s.metres += s.speed * dt;
      s.phase += s.rpm * 0.002 * dt;
      s.wheel += s.speed * dt * 1.7;
    }
    return s;
  }
  return { fresh, advance, ratios };
})();
if (typeof module !== "undefined") module.exports = Model;
