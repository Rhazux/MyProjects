const Model = (() => {
  const home = { x: 83, y: 231 };
  const defaults = () => [
    { x: 582, y: 87, via: [{ x: 281, y: 143 }] },
    { x: 646, y: 303, via: [{ x: 348, y: 280 }] },
  ];
  function route(patch) {
    return [home, ...patch.via, patch];
  }
  function point(path, t) {
    const lengths = path
      .slice(1)
      .map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y));
    const total = lengths.reduce((a, b) => a + b, 0);
    let walk = Math.min(1, Math.max(0, t)) * total;
    for (let i = 0; i < lengths.length; i++) {
      if (walk <= lengths[i] || i === lengths.length - 1) {
        const a = path[i],
          b = path[i + 1],
          f = walk / (lengths[i] || 1);
        return {
          x: a.x + (b.x - a.x) * f,
          y: a.y + (b.y - a.y) * f,
          angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
          total,
        };
      }
      walk -= lengths[i];
    }
  }
  function colony(patches) {
    return {
      time: 0,
      supply: patches.map(() => 8),
      strength: patches.map(() => 1),
      returned: patches.map(() => 0),
      ants: Array.from({ length: 14 }, (_, i) => ({
        id: i,
        patch: i % patches.length,
        progress: 0,
        back: false,
        carrying: false,
        wait: i * 0.14,
      })),
    };
  }
  function advance(sim, patches, dt) {
    sim.time += dt;
    sim.strength = sim.strength.map((n) => Math.max(1, n - dt * 0.025));
    for (const ant of sim.ants) {
      if (ant.wait > 0) {
        ant.wait -= dt;
        continue;
      }
      if (ant.patch < 0) continue;
      const path = route(patches[ant.patch]);
      const distance = point(path, 0).total;
      ant.progress = Math.min(
        1,
        ant.progress + ((125 + (ant.id % 5) * 7) * dt) / Math.max(1, distance),
      );
      if (ant.progress < 1) continue;
      if (!ant.back) {
        ant.carrying = sim.supply[ant.patch] > 0;
        if (ant.carrying) sim.supply[ant.patch]--;
        ant.back = true;
        ant.progress = 0;
      } else {
        if (ant.carrying) {
          sim.returned[ant.patch]++;
          sim.strength[ant.patch] += 1.45;
        }
        ant.back = false;
        ant.carrying = false;
        ant.progress = 0;
        const options = patches.map((p, i) =>
            sim.supply[i]
              ? (sim.strength[i] * 600) / (point(route(p), 0).total || 1)
              : 0,
          ),
          sum = options.reduce((a, b) => a + b, 0);
        ant.patch = -1;
        let pick =
          ((ant.id * 0.618 + sim.returned.reduce((a, b) => a + b, 0) * 0.393) %
            1) *
          sum;
        for (let i = 0; i < options.length; i++) {
          pick -= options[i];
          if (options[i] > 0 && pick <= 0) {
            ant.patch = i;
            break;
          }
        }
        ant.wait = 0.16;
      }
    }
  }
  return { home, defaults, route, point, colony, advance };
})();
if (typeof module !== "undefined") module.exports = Model;
