const Model = (() => {
  const width = 12,
    height = 6,
    materials = { Tile: 0.88, Timber: 0.55, Curtain: 0.13 };
  const names = ["Direct", "North", "East", "South", "West"];
  function paths(source, listener, surfaces) {
    const [sx, sy] = source,
      [lx, ly] = listener;
    const images = [
      [sx, sy],
      [sx, -sy],
      [2 * width - sx, sy],
      [sx, 2 * height - sy],
      [-sx, sy],
    ];
    return images.map(([ix, iy], i) => {
      const dx = ix - lx,
        dy = iy - ly,
        distance = Math.hypot(dx, dy);
      let bounce = null;
      if (i) {
        const t =
          i === 1
            ? -ly / dy
            : i === 2
              ? (width - lx) / dx
              : i === 3
                ? (height - ly) / dy
                : -lx / dx;
        bounce = [lx + t * dx, ly + t * dy];
      }
      const gain = (i ? materials[surfaces[i - 1]] : 1) / (1 + distance * 0.32);
      return {
        name: names[i],
        distance,
        ms: (distance / 343) * 1000,
        bounce,
        gain,
        pan: distance ? dx / distance : 0,
      };
    });
  }
  function csv(arrivals) {
    return (
      [
        "path,distance_m,arrival_ms,relative_amplitude",
        ...arrivals.map((a) =>
          [
            a.name,
            a.distance.toFixed(3),
            a.ms.toFixed(3),
            a.gain.toFixed(4),
          ].join(","),
        ),
      ].join("\n") + "\n"
    );
  }
  return { width, height, names, materials, paths, csv };
})();
if (typeof module !== "undefined") module.exports = Model;
