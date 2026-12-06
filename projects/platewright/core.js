const Platewright = (() => {
  // All masses in the search are quarter-kilogram units.
  function units(value, label) {
    const s = String(value).trim(),
      n = Number(s) * 4;
    if (
      !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s) ||
      !Number.isSafeInteger(n) ||
      n < 0 ||
      n > 4000
    )
      throw Error(label + " must be 0–1,000 kg in 0.25 kg steps.");
    return n;
  }
  function preferable(a, b) {
    if (!b || a.length !== b.length) return !b || a.length < b.length;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i];
    return false;
  }
  function solve(targetKg, barKg, inventory) {
    const target = units(targetKg, "Target"),
      bar = units(barKg, "Bar mass");
    if (inventory.length > 12)
      throw Error("Use up to 12 different plate sizes.");
    const seen = new Set();
    const pairs = inventory
      .map(([kg, count]) => {
        const weight = units(kg, "Plate mass");
        if (!weight || seen.has(weight))
          throw Error("Give each row a distinct, positive plate mass.");
        seen.add(weight);
        if (!/^\d+$/.test(String(count)) || Number(count) > 20)
          throw Error("Enter 0–20 whole pairs per size.");
        return [weight, Number(count)];
      })
      .sort((a, b) => b[0] - a[0]);
    if (target < bar) return { total: null, plates: [], shortfall: null };
    const limit = Math.floor((target - bar) / 2);
    const best = Array(limit + 1);
    best[0] = [];
    for (const [weight, count] of pairs) {
      for (
        let copy = 0;
        copy < Math.min(count, Math.floor(limit / weight));
        copy++
      ) {
        for (let sum = limit; sum >= weight; sum--) {
          if (!best[sum - weight]) continue;
          const candidate = best[sum - weight].concat(weight);
          if (preferable(candidate, best[sum])) best[sum] = candidate;
        }
      }
    }
    let sum = limit;
    while (!best[sum]) sum--;
    const total = bar + 2 * sum;
    return {
      total: total / 4,
      plates: best[sum].map((w) => w / 4),
      shortfall: (target - total) / 4,
    };
  }
  return { solve };
})();
if (typeof module !== "undefined") module.exports = Platewright;
