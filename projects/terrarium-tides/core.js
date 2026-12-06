const Terra = (() => {
  const traits = {
    moss: { water: 75, light: 4 },
    fern: { water: 62, light: 6 },
    succulent: { water: 30, light: 8 },
  };
  const plant = (species, size = 1, health = 3) => ({ species, size, health });
  function initial() {
    return {
      day: 0,
      water: 66,
      light: 6,
      beds: [
        plant("moss", 3),
        null,
        plant("fern", 4),
        null,
        plant("succulent", 3),
        null,
        plant("moss", 2),
      ],
    };
  }
  function tick(s) {
    const day = s.day + 1,
      water = Math.max(0, s.water - 3 - s.light * 0.5);
    const events = [];
    const beds = s.beds.map((p, i) => {
      if (!p) return null;
      const t = traits[p.species],
        comfort =
          Math.abs(s.water - t.water) / 34 + Math.abs(s.light - t.light) / 7;
      const health = Math.max(
        0,
        Math.min(5, p.health + (comfort <= 1.05 ? 1 : -1)),
      );
      if (!health) {
        events.push("Pocket " + (i + 1) + " returned to bare soil.");
        return null;
      }
      return plant(
        p.species,
        Math.min(
          6,
          Math.max(1, p.size + (comfort <= 1.05 ? 1 : health <= 2 ? -1 : 0)),
        ),
        health,
      );
    });
    const mature = beds.map((p) => p && p.size === 6 && p.health >= 4);
    if (day % 3 === 0)
      mature.forEach((ready, i) => {
        if (!ready) return;
        const candidates = day % 2 ? [i + 1, i - 1] : [i - 1, i + 1];
        const j = candidates.find((j) => j >= 0 && j < beds.length && !beds[j]);
        if (j !== undefined) {
          beds[j] = plant(beds[i].species);
          events.push(beds[i].species + " spread into pocket " + (j + 1) + ".");
        }
      });
    return { state: { day, water, light: s.light, beds }, events };
  }
  function mist(s) {
    s.water = Math.min(100, s.water + 20);
  }
  function stats(s) {
    return [
      s.day,
      s.water,
      s.light,
      ...Object.keys(traits).map(
        (name) => s.beds.filter((p) => p?.species === name).length,
      ),
    ];
  }
  return { traits, initial, tick, mist, plant, stats };
})();
if (typeof module !== "undefined") module.exports = Terra;
