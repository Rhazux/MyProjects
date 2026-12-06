const Model = (() => {
  const factors = {
      water: [0.84, 0.49, 0.22],
      salt: [0.56, 0.74, 0.18],
      spirit: [0.33, 0.58, 0.87],
    },
    colors = ["#cf911b", "#bd466a", "#3c739b"];
  function make(drops, solvent) {
    if (!drops.some((n) => n > 0)) return null;
    return { drops: drops.slice(), solvent, time: 0 };
  }
  function front(time) {
    return Math.sqrt(Math.min(1, Math.max(0, time) / 6));
  }
  function bands(run) {
    return factors[run.solvent].map((v, i) => ({
      height: v * front(run.time),
      strength: run.drops[i],
    }));
  }
  return { colors, factors, make, bands, front };
})();
if (typeof module !== "undefined") module.exports = Model;
