const GhostSplit = (() => {
  const example = [
    "distance_m,time_s\n0,0\n400,24\n1000,60",
    "distance_m,time_s\n0,0\n200,11\n600,39\n1000,62",
  ];
  function parse(csv) {
    const rows = csv
      .trimEnd()
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/);
    if (rows[0].trim() !== "distance_m,time_s")
      throw Error("Row 1 needs the header distance_m,time_s.");
    if (rows.length < 3 || rows.length > 2001)
      throw Error("Supply between 2 and 2,000 sample rows.");
    const points = [];
    rows.slice(1).forEach((row, i) => {
      const fields = row.split(",").map((field) => field.trim());
      const point = fields.map(Number);
      if (
        fields.length !== 2 ||
        fields.some((s) => !/^(?:\d+\.?\d*|\.\d+)$/.test(s)) ||
        point.some((n) => !Number.isFinite(n) || n > 10000000)
      )
        throw Error(
          "Row " +
            (i + 2) +
            " needs two decimal numbers between 0 and 10,000,000.",
        );
      if (i && (point[0] <= points[i - 1][0] || point[1] <= points[i - 1][1]))
        throw Error(
          "Row " + (i + 2) + " must increase both distance and elapsed time.",
        );
      points.push(point);
    });
    return points;
  }
  function timeAt(points, distance) {
    if (distance < points[0][0] || distance > points.at(-1)[0])
      throw Error("Outside this lap.");
    let lo = 0,
      hi = points.length - 1;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (points[mid][0] <= distance) lo = mid;
      else hi = mid;
    }
    const [x, t] = points[lo],
      [end, finish] = points[hi];
    return t + ((distance - x) / (end - x)) * (finish - t);
  }
  function range(a, b) {
    const lo = Math.max(a[0][0], b[0][0]),
      hi = Math.min(a.at(-1)[0], b.at(-1)[0]);
    if (lo >= hi) throw Error("The laps need a shared distance interval.");
    return [lo, hi];
  }
  function split(a, b, x) {
    return timeAt(b, x) - timeAt(a, x);
  }
  return { example, parse, timeAt, range, split };
})();
if (typeof module !== "undefined") module.exports = GhostSplit;
