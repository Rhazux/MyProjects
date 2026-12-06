const { el, g, rect, path, dot, label, circle, reading, clamp } = B;
let sim, tilt, power, trail, pinned, drag, pull, remember;
function draw() {
  B.board("#c7d4be", "#f1ddb6");
  for (let j = 0; j < 2; j++) {
    const row = [];
    for (let x = 0; x <= 1000; x += 16)
      row.push([
        x,
        105 + j * 42 + 14 * Math.sin(x / 106 + j * 2) + 7 * Math.cos(x / 44),
      ]);
    path([[0, 299], ...row, [1000, 299]], j ? "#749685" : "#a8bca2");
  }
  for (let i = 0; i < 42; i++) {
    let x = B.seed(i + 19) * 680,
      y = 175 + B.seed(i + 73) * 72,
      h = 15 + B.seed(i) * 32;
    path(
      [
        [x - 8, y],
        [x, y - h],
        [x + 8, y],
      ],
      "#5f8071",
    );
  }
  rect(0, 250, 1000, 196, B.gradient(250, 196, "#b59b72", "#d7bd93"));
  circle(335, 343, 236, 48, "#7e7d66");
  circle(335, 333, 236, 45, "#d4bd86", "#827c60", 3);
  for (let n = 1; n < 5; n++)
    circle(335, 333, 47 * n, 9 * n, null, "#9f956f", 1);
  const ax = Model.axis(sim.azimuth, tilt),
    pivot = [335, 329],
    tip = [335 + ax[0] * 171, 329 - ax[1] * 171 + ax[2] * 58];
  const angle = Math.atan2(tip[0] - 335, 329 - tip[1]);
  g.save();
  g.translate(...pivot);
  g.rotate(angle);
  path(
    [
      [0, 0],
      [-13, -28],
      [-70, -64],
      [-78, -82],
      [-65, -100],
      [-22, -117],
      [-7, -122],
      [-5, -161],
      [6, -161],
      [10, -122],
      [35, -113],
      [67, -99],
      [78, -81],
      [71, -62],
      [14, -26],
    ],
    "#ad583d",
    "#5b5545",
    3,
  );
  circle(0, -82, 76, 15, "#ca8050", "#79563f", 2);
  circle(0, -99, 61, 11, "#e4b574");
  circle(0, -114, 32, 8, "#658a78");
  for (let i = 0; i < 8; i++) {
    const a = sim.spin + (i * Math.PI) / 4;
    if (Math.sin(a) >= 0) {
      const u = Math.cos(a);
      path(
        [
          [61 * u, -99 + 10 * Math.sin(a)],
          [75 * u, -82 + 14 * Math.sin(a)],
          [62 * u, -58 + 9 * Math.sin(a)],
          [15 * u, -28],
        ],
        null,
        i % 2 ? "#e0c378" : "#356e68",
        5,
      );
    }
  }
  circle(0, -156, 7, 4, "#e7d4a3");
  dot(0, 0, 4, "#4c6057");
  g.restore();
  label("LACQUER TOP", 37, 45, "#365a4d", 17);
  rect(654, 41, 306, 354, "#304d48");
  label("AXLE · PLAN VIEW", 681, 79, "#dfd5ad", 17);
  for (let r of [34, 68, 102]) circle(807, 231, r, r, null, "#69877b", 1);
  path(
    [
      [686, 231],
      [928, 231],
    ],
    null,
    "#5a7468",
    1,
  );
  path(
    [
      [807, 110],
      [807, 350],
    ],
    null,
    "#5a7468",
    1,
  );
  function onGrid(p) {
    return [807 + p[0] * 140, 231 + p[1] * 140];
  }
  if (pinned.length) path(pinned.map(onGrid), null, "#8aa7b0", 2);
  if (trail.length) path(trail.map(onGrid), null, "#edc97c", 3);
  const loc = onGrid([ax[0], ax[2]]);
  path([[807, 231], loc], null, "#bfbd96", 2);
  dot(...loc, 6, "#efaa77");
  rect(0, 446, 1000, 154, "#345047");
  label("RIPCORD", 38, 486, "#eddfb6", 18);
  path(
    [
      [86, 536],
      [925, 536],
    ],
    null,
    "#253d35",
    8,
  );
  const handle = 500 + pull;
  for (let x = 110; x < 910; x += 16)
    path(
      [
        [x, 532],
        [x + 8, 539],
      ],
      null,
      "#d1b987",
      2,
    );
  rect(handle - 23, 516, 46, 40, "#c09354");
  rect(handle - 15, 520, 30, 31, "#ead09b");
  path(
    [
      [handle - 8, 528],
      [handle + 8, 528],
      [handle + 8, 544],
      [handle - 8, 544],
      [handle - 8, 528],
    ],
    null,
    "#8c724d",
    2,
  );
  label("←  PULL  /  RELEASE  →", 500, 580, "#d9d3ad", 14, "center");
  reading(
    (sim.omega
      ? "Spinning " + (sim.omega > 0 ? "right" : "left")
      : "Top at rest") +
      " · " +
      Math.abs(sim.omega).toFixed(1) +
      " rad/s · tilt " +
      tilt +
      "° · " +
      pinned.length +
      " pinned points",
  );
}
function reset() {
  sim = { spin: 0, azimuth: 0.5, omega: 0 };
  tilt = 26;
  power = 64;
  trail = [];
  pinned = [];
  drag = null;
  pull = 0;
  remember = 0;
  B.set("tilt", tilt, (v) => v + "°");
  B.set("power", power, (v) => v + "%");
}
function release(omega) {
  if (!omega) {
    B.status("Pull at least a little farther to start the top.");
    draw();
    return;
  }
  sim.omega = omega;
  trail = [];
  remember = 0;
  B.play(
    24,
    (dt, t) => {
      Model.advance(sim, dt);
      if (t >= remember) {
        const a = Model.axis(sim.azimuth, tilt);
        trail.push([a[0], a[2]]);
        if (trail.length > 550) trail.shift();
        remember = t + 0.038;
      }
      return !!sim.omega;
    },
    draw,
    () => {
      sim.omega = 0;
    },
  );
  draw();
}
function catchTop() {
  B.stop();
  sim.omega = 0;
  draw();
}
B.range(
  "tilt",
  (n) => {
    tilt = n;
    draw();
  },
  (v) => v + "°",
);
B.range(
  "power",
  (n) => {
    power = n;
    draw();
  },
  (v) => v + "%",
);
B.button("right", () => release(power * 0.95));
B.button("left", () => release(-power * 0.95));
B.button("brake", catchTop);
B.button("trace", () => {
  pinned = trail.map((p) => [...p]);
  draw();
  B.status(
    pinned.length
      ? "Current trail pinned."
      : "Spin the top to record an axle trail.",
  );
});
B.bind(draw, reset, "gyro-grove", {
  down(x, y) {
    if (y >= 470) {
      B.stop();
      sim.omega = 0;
      drag = { x, t: performance.now() };
      pull = 0;
    }
  },
  move(x) {
    if (drag) pull = clamp(x - drag.x, -375, 375);
  },
  up() {
    if (drag) {
      const value = Model.spinFromPull(pull, performance.now() - drag.t);
      drag = null;
      pull = 0;
      release(value);
    }
  },
  key(k) {
    if (k === " ") {
      catchTop();
      return true;
    }
    if (k === "ArrowLeft" || k === "ArrowRight") {
      release((k === "ArrowRight" ? 1 : -1) * power * 0.95);
      return true;
    }
  },
});
