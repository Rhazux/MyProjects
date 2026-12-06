const Model = (() => {
  function rng(seed) {
    let value = seed >>> 0;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }
  function deal(n, pick, prize, random) {
    const all = Array.from({ length: n }, (_, i) => i),
      others = all.filter((i) => i !== pick);
    const alternative =
      prize === pick ? others[Math.floor(random() * others.length)] : prize;
    return {
      pick,
      prize,
      alternative,
      opened: others.filter((i) => i !== alternative),
    };
  }
  function trial(n, random) {
    const pick = Math.floor(random() * n),
      prize = Math.floor(random() * n);
    return deal(n, pick, prize, random);
  }
  function compare(n, count, random) {
    let stay = 0;
    for (let i = 0; i < count; i++) {
      const t = trial(n, random);
      if (t.pick === t.prize) stay++;
    }
    return { stay, swap: count - stay };
  }
  return { rng, deal, trial, compare };
})();
if (typeof module !== "undefined") module.exports = Model;
