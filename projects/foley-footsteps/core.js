"use strict";
const Model = (() => {
  const duration = 6,
    span = { shoe: 0.18, latch: 0.24, bell: 0.72 };
  function sample(type, t) {
    if (t < 0 || t >= span[type]) return 0;
    const n = Math.sin(Math.floor(t * 16000) * 78.233 + 4.31) * 43758.5453,
      noise = 2 * (n - Math.floor(n)) - 1;
    if (type === "bell")
      return (
        Math.exp(-t * 6) *
        (0.58 * Math.sin(2 * Math.PI * 880 * t) +
          0.18 * Math.sin(2 * Math.PI * 1318 * t)) *
        Math.min(1, t / 0.004)
      );
    if (type === "latch")
      return (
        noise *
        0.6 *
        (Math.exp(-t * 80) +
          (t > 0.085 ? 0.7 * Math.exp(-(t - 0.085) * 92) : 0))
      );
    return (
      0.64 *
      Math.exp(-t * 25) *
      (0.6 * Math.sin(2 * Math.PI * (99 - 90 * t) * t) + 0.4 * noise)
    );
  }
  function add(cues, type, time) {
    if (!Object.hasOwn(span, type) || cues.length >= 48) return cues;
    return [...cues, { type, time: Math.max(0, Math.min(5.96, time)) }];
  }
  function render(cues, rate = 16000) {
    const out = new Float32Array(duration * rate);
    for (const q of cues) {
      const at = Math.round(q.time * rate);
      for (
        let i = 0;
        i < Math.ceil(span[q.type] * rate) && i + at < out.length;
        i++
      )
        out[at + i] += sample(q.type, i / rate);
    }
    for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i]);
    return out;
  }
  return { duration, span, sample, add, render };
})();
if (typeof module !== "undefined") module.exports = Model;
