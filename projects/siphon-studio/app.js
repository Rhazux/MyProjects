const { el, rect, path, dot, label, circle, board, clamp, reading, g } = B;
let sim, outlet, crest, drag;
const y = (h) => 492 - h * 4;
function tube() {
  const p = [
    [243, y(8)],
    [243, y(crest) + 37],
  ];
  for (let i = 0; i <= 30; i++) {
    const a = Math.PI - (i * Math.PI) / 30;
    p.push([482 + 239 * Math.cos(a), y(crest) + 37 - 55 * Math.sin(a)]);
  }
  p.push([721, y(outlet)]);
  return p;
}
function lengths(p) {
  const a = [0];
  for (let i = 1; i < p.length; i++)
    a.push(a.at(-1) + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return a;
}
function at(p, ls, v) {
  const d = clamp(v, 0, 1) * ls.at(-1);
  let i = 1;
  while (i < ls.length - 1 && ls[i] < d) i++;
  const t = (d - ls[i - 1]) / (ls[i] - ls[i - 1] || 1);
  return [
    p[i - 1][0] + t * (p[i][0] - p[i - 1][0]),
    p[i - 1][1] + t * (p[i][1] - p[i - 1][1]),
  ];
}
function jar(x, n, name) {
  const top = y(n);
  rect(x, 174, 227, 320, "#d4e4da77");
  rect(
    x + 5,
    top,
    217,
    492 - top,
    B.gradient(top, 492 - top, "#79c2b6", "#388b8c"),
  );
  for (let i = 0; i < 5; i++) {
    path(
      [
        [x + 7, top + 3 + i * 8],
        [x + 218, top + 3 + i * 8],
      ],
      null,
      "#e2efe440",
      1,
    );
  }
  path(
    [
      [x, 173],
      [x, 489],
      [x + 7, 500],
      [x + 219, 500],
      [x + 227, 487],
      [x + 227, 173],
    ],
    null,
    "#59837d",
    6,
  );
  path(
    [
      [x - 8, 173],
      [x + 235, 173],
    ],
    null,
    "#537972",
    4,
  );
  for (let n = 10; n <= 70; n += 10) {
    path(
      [
        [x + 3, y(n)],
        [x + 18, y(n)],
      ],
      null,
      "#457874",
      2,
    );
    label(String(n), x + 23, y(n) + 4, "#446c66", 12);
  }
  label(name, x + 115, 537, "#254f50", 17, "center");
}
function draw() {
  board("#f4ecd3", "#c2d6c6");
  for (let x = 28; x < 1000; x += 48)
    path(
      [
        [x, 32],
        [x, 485],
      ],
      null,
      "#688b771e",
      1,
    );
  for (let y = 53; y < 495; y += 48)
    path(
      [
        [20, y],
        [978, y],
      ],
      null,
      "#688b771e",
      1,
    );
  rect(0, 494, 1000, 15, "#a58a69");
  rect(0, 509, 1000, 91, "#ddd0a9");
  jar(108, sim.left, "SOURCE  ·  " + sim.left.toFixed(1) + " cm");
  jar(624, sim.right, "RECEIVER  ·  " + sim.right.toFixed(1) + " cm");
  const p = tube(),
    ls = lengths(p);
  path(p, null, "#537a73", 18);
  path(p, null, "#cfdfd1", 12);
  if (sim.fill > 0) {
    const line = [];
    for (let i = 0; i <= 100; i++) line.push(at(p, ls, (sim.fill * i) / 100));
    path(line, null, "#267b83", 8);
    if (Model.rate(sim, outlet) > 0) {
      for (let i = 0; i < 12; i++) {
        const t = (i / 12 + sim.travel * 0.025) % 1;
        path(
          [at(p, ls, t), at(p, ls, Math.min(1, t + 0.012))],
          null,
          "#ade3d0",
          3,
        );
      }
    }
  }
  if (sim.air > 0)
    dot(...at(p, ls, 0.53 + (1 - sim.air) * 0.15), 6, "#fff9dc", "#508e8c", 2);
  rect(706, y(outlet) - 6, 30, 11, "#ab8750");
  if (Model.rate(sim, outlet) > 0 && outlet > sim.right) {
    path(
      [
        [721, y(outlet) + 6],
        [721, y(sim.right)],
      ],
      null,
      "#3d9ba4",
      6,
    );
    circle(721, y(sim.right), 22, 5, null, "#b2ead6", 2);
  }
  label("GLASS TRANSFER / 01", 36, 46, "#446b63", 17);
  const rate = Model.rate(sim, outlet);
  label("FLOW  " + rate.toFixed(1) + " cm/s", 970, 566, "#345f5f", 18, "right");
  reading(
    (sim.priming
      ? "Priming"
      : sim.fill === 1
        ? rate
          ? "Flowing"
          : "Column full, flow stopped"
        : "Open air in tube") +
      " · source " +
      sim.left.toFixed(1) +
      " cm · catch " +
      sim.right.toFixed(1) +
      " cm",
  );
}
function run() {
  B.play(
    12,
    (dt) => {
      Model.advance(sim, outlet, dt);
      return sim.priming || Model.rate(sim, outlet) > 0.06 || sim.air > 0;
    },
    draw,
  );
}
function prime() {
  sim.priming = sim.fill < 1;
  sim.air = 0;
  run();
  draw();
}
function mouth(n) {
  outlet = clamp(Math.round(n), 4, 75);
  B.set("outlet", outlet, (v) => v + " cm");
  if (sim.fill === 1) run();
  draw();
}
function reset() {
  sim = Model.fresh();
  outlet = 14;
  crest = 86;
  drag = false;
  B.set("outlet", outlet, (v) => v + " cm");
  B.set("crest", crest, (v) => v + " cm");
}
B.range("outlet", mouth, (v) => v + " cm");
B.range(
  "crest",
  (v) => {
    crest = v;
    draw();
  },
  (v) => v + " cm",
);
B.button("prime", prime);
B.button("vent", () => {
  Model.vent(sim);
  run();
  draw();
  B.status("Air entered the arch and broke the column.");
});
B.button("step", () => {
  B.stop();
  for (let i = 0; i < 50; i++) Model.advance(sim, outlet, 0.02);
  draw();
});
B.button("topup", () => {
  sim.left = 70;
  draw();
  if (sim.fill === 1) run();
});
B.bind(draw, reset, "siphon-studio", {
  down(x, py) {
    drag = Math.abs(x - 721) < 67;
    if (drag) mouth((492 - py) / 4);
  },
  move(x, py) {
    if (drag) mouth((492 - py) / 4);
  },
  up() {
    drag = false;
  },
  key(k) {
    if (k === " ") {
      prime();
      return true;
    }
    if (k === "ArrowUp" || k === "ArrowDown") {
      mouth(outlet + (k === "ArrowUp" ? 2 : -2));
      return true;
    }
  },
});
