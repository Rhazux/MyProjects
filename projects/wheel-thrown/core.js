const Wheel = (() => {
  const forms = {
    jar: [78, 105, 124, 119, 87, 56, 64],
    bowl: [43, 64, 86, 103, 116, 124, 129],
    flask: [62, 89, 108, 97, 60, 36, 42],
  };
  const names = [
    "Foot",
    "Lower wall",
    "Belly",
    "Middle wall",
    "Shoulder",
    "Neck",
    "Lip",
  ];
  const height = 246,
    step = height / 6,
    floor = 350;
  // Harmonic-mean tangents preserve monotonicity on each interval.
  function tangent(profile, station) {
    if (station === 0) return profile[1] - profile[0];
    if (station === 6) return profile[6] - profile[5];
    const left = profile[station] - profile[station - 1];
    const right = profile[station + 1] - profile[station];
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
  }
  function radiusAt(profile, t) {
    const n = Math.min(6, Math.max(0, t * 6)),
      i = Math.min(5, Math.floor(n)),
      f = n - i;
    const square = f * f,
      cube = square * f;
    return (
      (2 * cube - 3 * square + 1) * profile[i] +
      (cube - 2 * square + f) * tangent(profile, i) +
      (-2 * cube + 3 * square) * profile[i + 1] +
      (cube - square) * tangent(profile, i + 1)
    );
  }
  function change(profile, index, radius) {
    const copy = [...profile];
    copy[index] = Math.round(Math.max(14, Math.min(140, radius)));
    return copy;
  }
  function volume(profile) {
    let cubicMm = 0;
    for (let i = 0; i < 240; i++) {
      const inner = Math.max(0, radiusAt(profile, (i + 0.5) / 240) - 5);
      cubicMm += (Math.PI * inner * inner * height) / 240;
    }
    return cubicMm / 1000000;
  }
  return { forms, names, radiusAt, change, volume, height, step, floor };
})();
if (typeof module !== "undefined") module.exports = Wheel;
