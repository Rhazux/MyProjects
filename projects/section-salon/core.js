const Model = (() => {
  const shapes = {
    cube: {
      v: [
        [-1, -1, -1],
        [1, -1, -1],
        [1, 1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
        [1, -1, 1],
        [1, 1, 1],
        [-1, 1, 1],
      ],
      f: [
        [0, 1, 2, 3],
        [4, 5, 6, 7],
        [0, 1, 5, 4],
        [1, 2, 6, 5],
        [2, 3, 7, 6],
        [3, 0, 4, 7],
      ],
    },
    octa: {
      v: [
        [1.4, 0, 0],
        [-1.4, 0, 0],
        [0, 1.4, 0],
        [0, -1.4, 0],
        [0, 0, 1.4],
        [0, 0, -1.4],
      ],
      f: [
        [0, 2, 4],
        [0, 4, 3],
        [0, 3, 5],
        [0, 5, 2],
        [1, 2, 5],
        [1, 5, 3],
        [1, 3, 4],
        [1, 4, 2],
      ],
    },
    tetra: {
      v: [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
      ],
      f: [
        [0, 1, 2],
        [0, 2, 3],
        [0, 3, 1],
        [1, 3, 2],
      ],
    },
  };
  const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
  function section(name, az, tilt, depth) {
    const A = (az * Math.PI) / 180,
      T = (tilt * Math.PI) / 180,
      n = [Math.cos(A) * Math.cos(T), Math.sin(T), Math.sin(A) * Math.cos(T)],
      u = [-Math.sin(A), 0, Math.cos(A)],
      v = [Math.cos(A) * -Math.sin(T), Math.cos(T), Math.sin(A) * -Math.sin(T)],
      m = shapes[name],
      hits = [];
    function add(p) {
      if (!hits.some((q) => Math.hypot(...q.map((x, i) => x - p[i])) < 1e-7))
        hits.push(p);
    }
    m.f.forEach((f) =>
      f.forEach((k, i) => {
        const a = m.v[k],
          b = m.v[f[(i + 1) % f.length]],
          sa = dot(a, n) - depth,
          sb = dot(b, n) - depth;
        if (Math.abs(sa) < 1e-8) add(a);
        if (sa * sb < 0)
          add(a.map((x, j) => x + ((b[j] - x) * sa) / (sa - sb)));
      }),
    );
    const pairs = hits.map((p) => ({ p, q: [dot(p, u), dot(p, v)] })),
      cx = pairs.reduce((s, k) => s + k.q[0], 0) / (pairs.length || 1),
      cy = pairs.reduce((s, k) => s + k.q[1], 0) / (pairs.length || 1);
    pairs.sort(
      (a, b) =>
        Math.atan2(a.q[1] - cy, a.q[0] - cx) -
        Math.atan2(b.q[1] - cy, b.q[0] - cx),
    );
    const area =
      Math.abs(
        pairs.reduce((s, k, i) => {
          const a = k.q,
            b = pairs[(i + 1) % pairs.length].q;
          return s + a[0] * b[1] - a[1] * b[0];
        }, 0),
      ) / 2;
    return {
      pairs,
      area,
      plane: [
        [-1.65, -1.65],
        [1.65, -1.65],
        [1.65, 1.65],
        [-1.65, 1.65],
      ].map(([x, y]) => n.map((c, i) => c * depth + u[i] * x + v[i] * y)),
    };
  }
  return { shapes, section };
})();
if (typeof module !== "undefined") module.exports = Model;
