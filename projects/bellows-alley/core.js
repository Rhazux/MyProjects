"use strict";
const Bellows = (() => {
  const banks = [
    [60, 64, 67, 72],
    [62, 65, 69, 74],
  ];
  const keys = (mask) => [0, 1, 2, 3].filter((i) => mask & (1 << i));
  function stroke(from, to, mask, ms = 420) {
    const limit = (v) => Math.max(0, Math.min(1, v));
    from = limit(from);
    to = limit(to);
    if (Math.abs(to - from) < 0.015) return null;
    return { from, to, mask: mask & 15, ms: Math.min(1700, Math.max(180, ms)) };
  }
  function notes(s) {
    return keys(s.mask).map((i) => banks[Number(s.to < s.from)][i]);
  }
  function append(tape, s) {
    return s ? [...tape, s].slice(-16) : tape;
  }
  function phraseWav(tape, rate = 22050) {
    const lengths = tape.map((s) => Math.round((s.ms * rate) / 1000));
    const frames = lengths.reduce((n, count) => n + count, 0);
    const bytes = new Uint8Array(44 + frames * 2);
    const view = new DataView(bytes.buffer);
    const tag = (offset, word) => {
      for (let i = 0; i < word.length; i++)
        bytes[offset + i] = word.charCodeAt(i);
    };
    tag(0, "RIFF");
    view.setUint32(4, bytes.length - 8, true);
    tag(8, "WAVE");
    tag(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    tag(36, "data");
    view.setUint32(40, frames * 2, true);
    let offset = 44;
    for (let i = 0; i < tape.length; i++) {
      const s = tape[i],
        length = lengths[i];
      const frequencies = notes(s).map((note) => 440 * 2 ** ((note - 69) / 12));
      const gain = Math.min(1, 0.48 + Math.abs(s.to - s.from)) * 0.7;
      for (let j = 0; j < length; j++, offset += 2) {
        if (!frequencies.length) continue;
        const t = j / rate;
        const envelope = Math.min(
          1,
          j / (rate * 0.012),
          (length - 1 - j) / (rate * 0.024),
        );
        let chord = 0;
        for (const f of frequencies) {
          const phase = (f * t) % 1;
          chord += 1 - 4 * Math.abs(((phase + 0.25) % 1) - 0.5);
        }
        view.setInt16(
          offset,
          Math.round((32767 * gain * envelope * chord) / frequencies.length),
          true,
        );
      }
    }
    return bytes;
  }
  return { keys, stroke, notes, append, phraseWav };
})();
if (typeof module !== "undefined") module.exports = Bellows;
