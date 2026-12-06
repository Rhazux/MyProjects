const { g, el, rect, path, dot, label, circle, board, clamp, reading } = B;
let sim, gas, clutch, gear;
function wheel(x, y, r, angle) {
  dot(x, y, r, "#293137", "#19242a", 3);
  dot(x, y, r * 0.64, "#b6b5a0", "#e7dfc4", 3);
  for (let i = 0; i < 5; i++) {
    const a = angle + i * 1.257;
    path(
      [
        [x, y],
        [x + Math.cos(a) * r * 0.53, y + Math.sin(a) * r * 0.53],
      ],
      null,
      "#505954",
      4,
    );
  }
  dot(x, y, r * 0.17, "#d4b768");
}
function draw() {
  board("#f8ecd0", "#d8b287");
  rect(0, 0, 1000, 310, B.gradient(0, 310, "#a7c7cb", "#f4d8ac"));
  dot(780, 92, 49, "#fbd699");
  for (let j = 0; j < 3; j++) {
    const hill = [];
    for (let x = -20; x <= 1020; x += 20)
      hill.push([
        x,
        155 +
          j * 35 +
          27 * Math.sin(x / (100 - j * 13) + j * 2 + sim.metres * 0.01),
      ]);
    path(
      [[0, 325], ...hill, [1000, 325]],
      ["#94afa3", "#708f81", "#53796f"][j],
    );
  }
  rect(0, 280, 1000, 77, "#69716d");
  rect(0, 351, 1000, 9, "#d3c9a9");
  const offset = (sim.metres * 14) % 140;
  for (let x = -offset; x < 1000; x += 140)
    path(
      [
        [x, 322],
        [x + 72, 322],
      ],
      null,
      "#f7dca8",
      5,
    );
  g.save();
  g.translate(140 + Math.min(156, sim.speed * 6), 0);
  circle(247, 311, 182, 11, "#33464270");
  path(
    [
      [62, 276],
      [75, 251],
      [129, 240],
      [170, 204],
      [231, 190],
      [286, 196],
      [334, 231],
      [399, 237],
      [429, 257],
      [431, 277],
      [416, 286],
      [75, 286],
    ],
    "#bc573e",
    "#603f38",
    4,
  );
  path(
    [
      [160, 238],
      [187, 209],
      [231, 201],
      [235, 236],
    ],
    "#d5e0d1",
    "#694d40",
    3,
  );
  path(
    [
      [248, 202],
      [281, 207],
      [316, 235],
      [249, 235],
    ],
    "#a9c5be",
    "#694d40",
    3,
  );
  rect(112, 254, 265, 6, "#efcc7f");
  rect(130, 262, 182, 2, "#f7e0b0");
  rect(249, 242, 23, 4, "#533f37");
  rect(407, 248, 14, 9, "#fbe7a7");
  wheel(131, 282, 30, sim.wheel);
  wheel(358, 282, 30, sim.wheel);
  g.restore();
  rect(0, 361, 1000, 239, "#233b3d");
  label("DRIVE TRAIN", 32, 401, "#e8d7b4", 18);
  const xA = 187,
    xB = 355 - clutch * 1.1;
  path(
    [
      [72, 477],
      [466, 477],
    ],
    null,
    "#b8bdb0",
    8,
  );
  for (const [x, a, color] of [
    [xA, sim.phase, "#ebad72"],
    [xB, sim.wheel * Model.ratios[gear], "#7fc4af"],
  ]) {
    circle(x, 477, 29, 53, color, "#e8d8ae", 3);
    for (let k = 0; k < 6; k++) {
      let ang = a + k * 1.047;
      path(
        [
          [x, 477],
          [x + Math.cos(ang) * 21, 477 + Math.sin(ang) * 40],
        ],
        null,
        "#3e5b55",
        3,
      );
    }
  }
  label("ENGINE", 123, 559, "#d3d8c6", 16);
  label("CLUTCH", 310, 559, "#d3d8c6", 16);
  for (const [x, y, val, top, name, c] of [
    [605, 498, sim.rpm, 5500, "ENGINE RPM", "#edb77b"],
    [824, 498, sim.speed * 3.6, 90, "SPEED · KM/H", "#9dd6bd"],
  ]) {
    g.beginPath();
    g.arc(x, y, 66, Math.PI, 2 * Math.PI);
    g.lineWidth = 7;
    g.strokeStyle = "#708c84";
    g.stroke();
    const a = Math.PI + clamp(val / top, 0, 1) * Math.PI;
    path(
      [
        [x, y],
        [x + Math.cos(a) * 58, y + Math.sin(a) * 58],
      ],
      null,
      c,
      5,
    );
    dot(x, y, 7, c);
    label(String(Math.round(val)), x, 529, "#f5e1b4", 22, "center");
    label(name, x, 562, "#c4cdbb", 14, "center");
  }
  reading(
    (sim.stalled ? "Engine stalled" : "Engine running") +
      " · " +
      Math.round(sim.rpm) +
      " rpm · " +
      (sim.speed * 3.6).toFixed(1) +
      " km/h · " +
      sim.metres.toFixed(1) +
      " m",
  );
}
function advance(dt) {
  Model.advance(sim, gas / 100, clutch / 100, gear, dt);
}
function reset() {
  sim = Model.fresh();
  gas = 40;
  clutch = 45;
  gear = 1;
  B.set("gas", gas, (v) => v + "%");
  B.set("clutch", clutch, (v) => v + "%");
  el("gear").value = gear;
}
B.range(
  "gas",
  (v) => {
    gas = v;
    draw();
  },
  (v) => v + "%",
);
B.range(
  "clutch",
  (v) => {
    clutch = v;
    draw();
  },
  (v) => v + "%",
);
el("gear").onchange = () => {
  gear = Number(el("gear").value);
  draw();
};
B.button("run", () => {
  B.play(
    4,
    (dt) => {
      advance(dt);
    },
    draw,
  );
  B.status("Four-second road test started.");
});
B.button("step", () => {
  B.stop();
  advance(0.5);
  draw();
});
B.button("restart", () => {
  B.stop();
  sim.rpm = 960;
  sim.stalled = false;
  clutch = 0;
  B.set("clutch", 0, (v) => v + "%");
  draw();
  B.status("Engine restarted with the clutch open.");
});
B.bind(draw, reset, "clutch-arcade", {
  key(k) {
    if (!["ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(k))
      return;
    const id = ["ArrowUp", "ArrowDown"].includes(k) ? "gas" : "clutch";
    el(id).value = clamp(
      Number(el(id).value) + (["ArrowUp", "ArrowRight"].includes(k) ? 5 : -5),
      0,
      100,
    );
    el(id).dispatchEvent(new Event("input"));
    return true;
  },
});
