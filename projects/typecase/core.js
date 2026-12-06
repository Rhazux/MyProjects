const Model = (function () {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function drawer() {
    return Object.fromEntries(
      [...letters].map((c) => [c, "AEIOU".includes(c) ? 3 : 2]),
    );
  }
  function compose(raw, stock) {
    const lines = raw.toUpperCase().split(/\r?\n/);
    if (
      !raw.trim() ||
      lines.length > 5 ||
      lines.some((s) => s.length > 16 || !/^[A-Z ]*$/.test(s))
    )
      throw Error("Use 1–5 lines, up to 16 letters A–Z or spaces per line.");
    const remaining = { ...stock },
      missing = [];
    const rows = lines.map((s, row) =>
      [...s].map((c, col) => {
        const available = c === " " || remaining[c] > 0;
        if (c !== " ") {
          if (available) remaining[c]--;
          else missing.push({ letter: c, row, col });
        }
        return { c, available };
      }),
    );
    return { rows, remaining, missing };
  }
  return { letters, drawer, compose };
})();
if (typeof module !== "undefined") module.exports = Model;
