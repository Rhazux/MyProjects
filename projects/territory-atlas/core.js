const Territory = (() => {
  const island = [
    [52, 200],
    [67, 178],
    [61, 160],
    [80, 152],
    [89, 125],
    [120, 120],
    [115, 111],
    [149, 104],
    [165, 89],
    [188, 93],
    [220, 78],
    [238, 83],
    [266, 65],
    [286, 52],
    [312, 65],
    [322, 72],
    [345, 61],
    [364, 63],
    [401, 49],
    [424, 55],
    [445, 50],
    [466, 64],
    [491, 67],
    [503, 61],
    [525, 74],
    [540, 69],
    [560, 80],
    [583, 78],
    [605, 94],
    [632, 88],
    [661, 95],
    [676, 111],
    [694, 112],
    [706, 132],
    [725, 136],
    [737, 148],
    [729, 165],
    [744, 180],
    [735, 197],
    [751, 217],
    [734, 233],
    [733, 256],
    [719, 265],
    [713, 299],
    [691, 305],
    [698, 317],
    [674, 324],
    [666, 344],
    [640, 357],
    [616, 353],
    [596, 364],
    [576, 355],
    [559, 365],
    [529, 366],
    [505, 382],
    [486, 373],
    [472, 391],
    [447, 384],
    [427, 396],
    [400, 390],
    [373, 402],
    [356, 391],
    [320, 397],
    [296, 387],
    [278, 393],
    [247, 380],
    [224, 384],
    [215, 374],
    [196, 369],
    [175, 371],
    [160, 355],
    [143, 359],
    [126, 346],
    [109, 350],
    [98, 330],
    [81, 316],
    [88, 298],
    [70, 290],
    [77, 274],
    [62, 260],
    [72, 245],
    [59, 231],
    [66, 219],
  ];
  function clip(poly, a, b, c) {
    if (!poly.length) return [];
    const out = [];
    let prev = poly.at(-1),
      v = a * prev[0] + b * prev[1] - c;
    for (const p of poly) {
      const u = a * p[0] + b * p[1] - c;
      if (u <= 0 !== v <= 0) {
        const t = v / (v - u);
        out.push([
          prev[0] + (p[0] - prev[0]) * t,
          prev[1] + (p[1] - prev[1]) * t,
        ]);
      }
      if (u <= 0) out.push(p);
      prev = p;
      v = u;
    }
    return out;
  }
  function cell(sites, i, land = island) {
    const s = sites[i];
    let p = land;
    for (let j = 0; j < sites.length; j++) {
      if (j === i) continue;
      const q = sites[j];
      const a = 2 * (q.x - s.x),
        b = 2 * (q.y - s.y),
        c =
          q.x * q.x + q.y * q.y - q.r * q.r - s.x * s.x - s.y * s.y + s.r * s.r;
      if (!a && !b && c === 0 && j < i) return [];
      p = clip(p, a, b, c);
    }
    return p;
  }
  function area(p) {
    return (
      Math.abs(
        p.reduce((a, v, i) => {
          const u = p[(i + 1) % p.length];
          return a + v[0] * u[1] - u[0] * v[1];
        }, 0),
      ) / 2
    );
  }
  function contains(x, y, land = island) {
    let inside = false;
    for (let i = 0, j = land.length - 1; i < land.length; j = i++) {
      const a = land[i],
        b = land[j];
      if (
        a[1] > y !== b[1] > y &&
        x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]
      )
        inside = !inside;
    }
    return inside;
  }
  return { island, clip, cell, area, contains };
})();
if (typeof module !== "undefined") module.exports = Territory;
