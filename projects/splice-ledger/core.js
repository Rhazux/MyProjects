const SpliceLedger = (() => {
  const maxBytes = 4 * 1024 * 1024;
  function fixture() {
    const rate = 8000,
      samples = new Int16Array(10000);
    const notes = [220, 330, 247, 440, 294];
    for (let i = 0; i < samples.length; i++) {
      const note = Math.floor(i / 2000),
        phase = (i % 2000) / rate;
      const envelope = Math.min(1, phase * 80) * Math.exp(-phase * 7);
      samples[i] = Math.round(
        (21000 *
          envelope *
          (Math.sin(2 * Math.PI * notes[note] * phase) +
            0.22 * Math.sin(4 * Math.PI * notes[note] * phase))) /
          1.22,
      );
    }
    return { rate, samples };
  }
  function parse(buffer) {
    if (buffer.byteLength > maxBytes) throw Error("The file exceeds 4 MiB.");
    if (buffer.byteLength < 12) throw Error("The RIFF header is truncated.");
    const view = new DataView(buffer);
    const tag = (offset) =>
      String.fromCharCode(...new Uint8Array(buffer, offset, 4));
    const u32 = (offset) => view.getUint32(offset, true),
      u16 = (offset) => view.getUint16(offset, true);
    if (tag(0) !== "RIFF" || tag(8) !== "WAVE")
      throw Error("Choose a little-endian RIFF/WAVE file.");
    if (u32(4) + 8 !== buffer.byteLength)
      throw Error("RIFF size does not match the file length.");
    let rate = 0,
      samples;
    for (let offset = 12; offset < buffer.byteLength; ) {
      if (offset + 8 > buffer.byteLength)
        throw Error("Truncated chunk header.");
      const id = tag(offset),
        size = u32(offset + 4),
        start = offset + 8,
        end = start + size;
      offset = end + (size % 2);
      if (offset > buffer.byteLength)
        throw Error("Truncated chunk or missing pad byte.");
      if (id === "fmt ") {
        if (rate || !(size === 16 || (size === 18 && u16(start + 16) === 0)))
          throw Error("Unsupported or repeated format chunk.");
        if (u16(start) !== 1 || u16(start + 2) !== 1 || u16(start + 14) !== 16)
          throw Error("Use uncompressed mono 16-bit PCM.");
        rate = u32(start + 4);
        if (
          rate < 8000 ||
          rate > 96000 ||
          u16(start + 12) !== 2 ||
          u32(start + 8) !== 2 * rate
        )
          throw Error(
            "Use an 8,000–96,000 Hz rate with valid mono PCM alignment.",
          );
      }
      if (id === "data") {
        if (!rate || samples || !size || size % 2)
          throw Error(
            "Expected one nonempty, aligned data chunk after the format.",
          );
        if (size / 2 > rate * 120) throw Error("The cue exceeds 120 seconds.");
        samples = new Int16Array(size / 2);
        for (let i = 0; i < samples.length; i++)
          samples[i] = view.getInt16(start + i * 2, true);
      }
    }
    if (!samples) throw Error("The file has no sample data.");
    return { rate, samples };
  }
  function boundary(seconds, rate, length) {
    if (seconds === "" || !Number.isFinite(Number(seconds)))
      throw Error("Enter a boundary in seconds.");
    return Math.max(0, Math.min(length, Math.round(Number(seconds) * rate)));
  }
  function encode({ rate, samples }, first, last) {
    if (
      !Number.isInteger(first) ||
      !Number.isInteger(last) ||
      first < 0 ||
      last > samples.length ||
      last <= first
    )
      throw Error("Choose a nonempty selection inside the cue.");
    const bytes = 2 * (last - first),
      buffer = new ArrayBuffer(44 + bytes),
      v = new DataView(buffer);
    const tag = (i, s) =>
      Array.from(s).forEach((ch, j) => v.setUint8(i + j, ch.charCodeAt(0)));
    const u32 = (i, n) => v.setUint32(i, n, true),
      u16 = (i, n) => v.setUint16(i, n, true);
    tag(0, "RIFF");
    u32(4, 36 + bytes);
    tag(8, "WAVE");
    tag(12, "fmt ");
    u32(16, 16);
    u16(20, 1);
    u16(22, 1);
    u32(24, rate);
    u32(28, rate * 2);
    u16(32, 2);
    u16(34, 16);
    tag(36, "data");
    u32(40, bytes);
    for (let i = first; i < last; i++)
      v.setInt16(44 + 2 * (i - first), samples[i], true);
    return buffer;
  }
  return { fixture, parse, encode, boundary, maxBytes };
})();
if (typeof module !== "undefined") module.exports = SpliceLedger;
