const StationBoard = (() => {
  function minutes(s) {
    const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(s);
    if (!m) throw Error("Use a valid 24-hour time.");
    return Number(m[1]) * 60 + Number(m[2]);
  }
  function clock(n) {
    return (
      String(Math.floor(n / 60) % 24).padStart(2, "0") +
      ":" +
      String(n % 60).padStart(2, "0") +
      (n >= 1440 ? " (+1d)" : "")
    );
  }
  function plan(rows, delay) {
    if (!Number.isInteger(delay) || delay < 0 || delay > 120)
      throw Error("Use 0–120 whole minutes of turnaround.");
    const ids = new Set();
    const trains = rows
      .map(([raw, a, d], i) => {
        const name = raw.trim();
        const start = minutes(a),
          end = minutes(d);
        if (!name || ids.has(name) || end <= start)
          throw Error(
            "Row " +
              (i + 1) +
              " needs a unique service ID and a later same-day departure.",
          );
        ids.add(name);
        return { name, start, end, release: end + delay };
      })
      .sort(
        (a, b) =>
          a.start - b.start || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0),
      );
    const releases = [];
    for (const t of trains) {
      let lane = releases.findIndex((end) => end <= t.start);
      if (lane < 0) lane = releases.length;
      releases[lane] = t.release;
      t.platform = lane + 1;
    }
    const times = [
      ...new Set(trains.flatMap((t) => [t.start, t.release])),
    ].sort((a, b) => a - b);
    let peak = null;
    for (let i = 0; i < times.length - 1; i++) {
      const start = times[i],
        active = trains.filter((t) => t.start <= start && t.release > start);
      if (active.length === releases.length) {
        peak = {
          start,
          end: times[i + 1],
          names: active.map((t) => t.name).sort(),
        };
        break;
      }
    }
    return { count: releases.length, trains, peak };
  }
  return { plan, clock };
})();
if (typeof module !== "undefined") module.exports = StationBoard;
