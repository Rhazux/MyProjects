const Model = (function () {
  function cycle(a, b) {
    let x = a,
      y = b;
    while (y) [x, y] = [y, x % y];
    return (a * b) / x;
  }
  function sound(track, t) {
    if (t < 0 || t > 0.18) return 0;
    return track === 0
      ? 0.65 *
          Math.exp(-t * 27) *
          Math.sin(2 * Math.PI * (57 * t + 1.6 * (1 - Math.exp(-35 * t))))
      : 0.36 *
          Math.exp(-t * 37) *
          (Math.sin(2 * Math.PI * 730 * t) +
            0.25 * Math.sin(2 * Math.PI * 1610 * t));
  }
  function bounce(tracks, bpm) {
    const rate = 22050,
      n = cycle(tracks[0].length, tracks[1].length),
      beat = 30 / bpm,
      len = Math.round(n * beat * rate),
      buffer = new ArrayBuffer(44 + 2 * len),
      v = new DataView(buffer);
    function tag(off, s) {
      for (let i = 0; i < 4; i++) v.setUint8(off + i, s.charCodeAt(i));
    }
    tag(0, "RIFF");
    v.setUint32(4, 36 + 2 * len, true);
    tag(8, "WAVE");
    tag(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    tag(36, "data");
    v.setUint32(40, 2 * len, true);
    for (let i = 0; i < len; i++) {
      const time = i / rate,
        k = Math.floor(time / beat);
      let value = 0;
      for (let back = 0; back <= 1; back++) {
        const step = (k - back + n) % n,
          age = time - (k - back) * beat;
        tracks.forEach((tr, j) => {
          if (tr[step % tr.length]) value += sound(j, age);
        });
      }
      v.setInt16(
        44 + 2 * i,
        Math.round(Math.max(-1, Math.min(1, value)) * 32767),
        true,
      );
    }
    return buffer;
  }
  return { cycle, sound, bounce };
})();
if (typeof module !== "undefined") module.exports = Model;
