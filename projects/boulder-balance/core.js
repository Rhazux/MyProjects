const Model = (() => {
  const shapes = {
    slate: {
      top: [-51, 55],
      base: [-64, 58],
      h: 30,
      m: 3.4,
      com: -2,
      points: [
        [-64, 0],
        [-82, -8],
        [-76, -22],
        [-51, -30],
        [55, -30],
        [77, -16],
        [70, -5],
        [58, 0],
      ],
      colour: "#788a87",
    },
    granite: {
      top: [-34, 31],
      base: [-43, 42],
      h: 45,
      m: 4.7,
      com: 1,
      points: [
        [-43, 0],
        [-58, -12],
        [-48, -34],
        [-34, -45],
        [31, -45],
        [51, -34],
        [57, -13],
        [42, 0],
      ],
      colour: "#b08778",
    },
    shell: {
      top: [-30, 34],
      base: [-58, 44],
      h: 30,
      m: 2.8,
      com: -11,
      points: [
        [-58, 0],
        [-72, -8],
        [-64, -22],
        [-30, -30],
        [34, -30],
        [59, -14],
        [44, 0],
      ],
      colour: "#c5aa7d",
    },
    basalt: {
      top: [-20, 20],
      base: [-32, 32],
      h: 37,
      m: 3,
      com: 0,
      points: [
        [-32, 0],
        [-44, -14],
        [-32, -32],
        [-20, -37],
        [20, -37],
        [38, -25],
        [43, -12],
        [32, 0],
      ],
      colour: "#69757a",
    },
  };
  function span(piece, side) {
    const p = shapes[piece.kind];
    return p[side]
      .map((v) => piece.x + (piece.flip ? -v : v))
      .sort((a, b) => a - b);
  }
  function inspect(stack) {
    let mass = 0,
      moment = 0;
    const joints = [];
    for (let i = stack.length - 1; i >= 0; i--) {
      const piece = stack[i],
        s = shapes[piece.kind];
      mass += s.m;
      moment += s.m * (piece.x + (piece.flip ? -s.com : s.com));
      const center = moment / mass;
      const support = i ? span(stack[i - 1], "top") : [287, 433],
        foot = span(piece, "base"),
        lo = Math.max(support[0], foot[0]),
        hi = Math.min(support[1], foot[1]);
      const valid = lo < hi && center >= lo && center <= hi;
      joints.push({
        i,
        center,
        lo,
        hi,
        valid,
        pivot:
          center < (lo + hi) / 2
            ? support[0] > foot[0]
              ? support[0]
              : foot[0]
            : support[1] < foot[1]
              ? support[1]
              : foot[1],
        dir: center < (lo + hi) / 2 ? -1 : 1,
        margin: Math.min(center - lo, hi - center),
      });
    }
    const failure = joints.filter((j) => !j.valid).at(-1) || null;
    return { joints, failure };
  }
  function heights(stack) {
    let y = 344;
    return stack.map((p) => {
      const base = y;
      y -= shapes[p.kind].h;
      return base;
    });
  }
  return { shapes, inspect, heights, span };
})();
if (typeof module !== "undefined") module.exports = Model;
