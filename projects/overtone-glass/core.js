const bases = [392, 466.16, 523.25, 622.25];
const initial = [20, 52, 33, 72];
function pitch(glass, fill) {
  return bases[glass] / Math.sqrt(1 + Math.max(0, Math.min(100, fill)) / 85);
}
function turn(a, b) {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}
function wave(notes, rate = 22050) {
  const end = Math.max(0.1, ...notes.map((n) => n.start + n.length + 0.18));
  const size = Math.ceil(end * rate);
  const buffer = new ArrayBuffer(44 + size * 2);
  const view = new DataView(buffer);
  const tag = (offset, text) =>
    [...text].forEach((ch, i) => view.setUint8(offset + i, ch.charCodeAt(0)));
  tag(0, "RIFF");
  view.setUint32(4, 36 + size * 2, true);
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
  view.setUint32(40, size * 2, true);
  const samples = new Float32Array(size);
  for (const n of notes) {
    for (let i = 0; i < (n.length + 0.18) * rate; i++) {
      const t = i / rate,
        phase = 2 * Math.PI * n.hz * t;
      const envelope =
        Math.min(1, t / 0.045) *
        Math.max(0, 1 - Math.max(0, t - n.length) / 0.18);
      const at = Math.round(n.start * rate) + i;
      if (at < size)
        samples[at] +=
          envelope * (Math.sin(phase) + 0.14 * Math.sin(2 * phase)) * 0.33;
    }
  }
  for (let i = 0; i < size; i++)
    view.setInt16(44 + 2 * i, Math.tanh(samples[i]) * 32766, true);
  return buffer;
}
const workshop = { pitch, turn, wave, initial };
if (typeof module !== "undefined" && module.exports) module.exports = workshop;
