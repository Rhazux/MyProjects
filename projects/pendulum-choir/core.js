const Model = (() => {
  const period = 14,
    count = 9;
  function cycles(i, mode) {
    return mode === "unison"
      ? 7
      : mode === "pairs"
        ? 7 + Math.floor(i / 2)
        : 7 + i;
  }
  function lengths(mode) {
    return Array.from(
      { length: count },
      (_, i) => 223 * (7 / cycles(i, mode)) ** 2,
    );
  }
  function perform(angles, mode, coupling) {
    const a = angles.map((v) => (v * Math.PI) / 180),
      v = Array(count).fill(0),
      freq = a.map((_, i) => (2 * Math.PI * cycles(i, mode)) / period),
      frames = [];
    const dt = 1 / 140,
      steps = period / dt;
    for (let k = 0; k <= steps; k++) {
      if (k % 4 === 0) frames.push(a.slice());
      const acc = a.map(
        (value, i) =>
          -freq[i] * freq[i] * value +
          coupling *
            0.9 *
            (a[Math.max(0, i - 1)] -
              value +
              (a[Math.min(count - 1, i + 1)] - value)),
      );
      for (let i = 0; i < count; i++) {
        v[i] += acc[i] * dt;
        a[i] += v[i] * dt;
      }
    }
    return frames;
  }
  return { count, period, cycles, lengths, perform };
})();
if (typeof module !== "undefined") module.exports = Model;
