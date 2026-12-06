const Model = (function () {
  const example =
    "1\n00:00:01,000 --> 00:00:03,000\nLast ferry to the island.\n\n2\n00:00:04,000 --> 00:00:06,000\nThe harbour lights are on.\n\n3\n00:00:07,000 --> 00:00:09,000\nSee you on the other side.\n";
  function parseTime(s) {
    const m = /^(\d\d):([0-5]\d):([0-5]\d),(\d{3})$/.exec(s);
    if (!m) throw Error("Invalid SRT timestamp.");
    return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +m[4];
  }
  function parse(text) {
    const blocks = text
      .trim()
      .replaceAll("\r", "")
      .split(/\n[ \t]*\n/);
    if (blocks.length > 500) throw Error("Use up to 500 cues.");
    return blocks.map((b, i) => {
      const [id, line, ...lines] = b.split("\n");
      try {
        if (!/^\d+$/.test(id) || !lines.join("").trim()) throw Error();
        const fields = line.split(/\s+-->\s+/);
        if (fields.length !== 2) throw Error();
        const [start, end] = fields.map(parseTime);
        if (start >= end) throw Error();
        return { start, end, text: lines.join("\n") };
      } catch {
        throw Error(
          "Check the number, timestamps and text in cue " + (i + 1) + ".",
        );
      }
    });
  }
  function retime(cues, s1, t1, s2, t2) {
    if (
      ![s1, t1, s2, t2].every((n) => Number.isFinite(n) && n >= 0) ||
      s2 <= s1 ||
      t2 <= t1
    )
      throw Error("Both anchor pairs must increase in time.");
    const scale = (t2 - t1) / (s2 - s1),
      warp = (t) => Math.round(t1 + (t - s1) * scale);
    return cues.map((c) => {
      const start = warp(c.start),
        end = warp(c.end);
      if (start < 0 || end > 359999999 || start >= end)
        throw Error(
          "The new timing falls outside the SRT range or collapses a cue.",
        );
      return { ...c, start, end };
    });
  }
  function stamp(n) {
    const p = (v, w) => String(v).padStart(w, "0");
    return (
      p(Math.floor(n / 3600000), 2) +
      ":" +
      p(Math.floor(n / 60000) % 60, 2) +
      ":" +
      p(Math.floor(n / 1000) % 60, 2) +
      "," +
      p(n % 1000, 3)
    );
  }
  function serialize(cues) {
    return (
      cues
        .map(
          (c, i) =>
            `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}`,
        )
        .join("\n\n") + "\n"
    );
  }
  function overlaps(cues) {
    const sorted = [...cues].sort((a, b) => a.start - b.start),
      conflicts = new Set();
    let far = null;
    for (const c of sorted) {
      if (far && c.start < far.end) {
        conflicts.add(far);
        conflicts.add(c);
      }
      if (!far || far.end < c.end) far = c;
    }
    return conflicts;
  }
  return { example, parse, retime, serialize, stamp, overlaps };
})();
if (typeof module !== "undefined") module.exports = Model;
