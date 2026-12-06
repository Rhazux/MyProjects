const Model = (() => {
  const cycle = [0, 1, 2, 3, 4, 5, 6, 7];
  function sample(turns, strip) {
    const slots = (((turns % 1) + 1) % 1) * 8;
    const frame = Math.floor(slots) % 8;
    return { frame, phase: strip[frame], fraction: slots - frame };
  }
  function legs(phase) {
    const a = (phase * Math.PI) / 4;
    return [
      Math.sin(a),
      Math.sin(a + 1.25),
      Math.sin(a + Math.PI),
      Math.sin(a + 4.4),
    ];
  }
  function replace(strip, index, pose) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index > 7 ||
      !cycle.includes(pose)
    )
      return strip.slice();
    return strip.map((v, i) => (i === index ? pose : v));
  }
  return { cycle, sample, legs, replace };
})();
if (typeof module !== "undefined") module.exports = Model;
