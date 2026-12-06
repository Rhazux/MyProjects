const { g, el, path, rect, dot, label, gradient, reading } = Nature;
const colors = ["#9d5739", "#2e797a", "#665687"];
let model,
  base,
  previous,
  goal,
  drag,
  pulsing,
  elapsed,
  trace,
  pinned,
  frame,
  last,
  acc,
  stiff,
  damp,
  steps,
  peak;
function draw() {
  rect(0, 0, 1000, 600, "#e8dfc9");
  label("SHAKE TABLE  /  03", 31, 44, "#48453a", 23);
  label("DYNAMIC MODEL LAB", 954, 44, "#595b4d", 16, "right");
  rect(31, 70, 509, 416, gradient(70, 416, "#b7d4cb", "#e5dfc3"));
  for (let i = 0; i < 10; i++) {
    const x = 33 + i * 51,
      h = 32 + Nature.seed(i + 33) * 61;
    rect(x, 468 - h, 41, h, "#9cb4a5");
    for (let j = 0; j < 4; j++) rect(x + 5 + j * 8, 452 - h, 3, 7, "#d1d2b7");
  }
  const floorX = model.x.map((x) => 273 + 1.6 * x),
    y = [344, 250, 156],
    baseX = 273 + 1.6 * base;
  for (let i = 0; i < 3; i++) {
    const a = i ? floorX[i - 1] : baseX,
      b = floorX[i],
      bot = i ? y[i - 1] : 428,
      top = y[i];
    path(
      [
        [a - 104, bot],
        [b - 104, top],
        [b - 92, top],
        [a - 92, bot],
      ],
      "#6d7971",
    );
    path(
      [
        [a + 94, bot],
        [b + 94, top],
        [b + 105, top],
        [a + 105, bot],
      ],
      "#718178",
    );
    path(
      [
        [a - 93, bot - 6],
        [b + 93, top + 7],
      ],
      null,
      "#909c87",
      4,
    );
    path(
      [
        [a + 93, bot - 6],
        [b - 93, top + 7],
      ],
      null,
      "#97a18a",
      4,
    );
    rect(b - 118, top - 5, 236, 14, "#615f51");
    rect(b - 118, top - 8, 236, 5, colors[i]);
    rect(b - 82, top - 27, 24, 18, "#b98e64");
    rect(b + 68, top - 30, 15, 20, colors[i]);
    dot(b + 75, top - 34, 6, "#eee3c4");
    label(String(i + 1), b - 137, top + 4, colors[i], 16);
  }
  rect(floorX[2] - 14, 124, 3, 24, "#615e51");
  path(
    [
      [floorX[2] - 11, 124],
      [floorX[2] + 26, 128],
      [floorX[2] - 11, 139],
    ],
    "#ce794d",
  );
  rect(48, 465, 470, 11, "#777664");
  rect(baseX - 165, 425, 330, 21, "#45594f");
  rect(baseX - 156, 447, 312, 17, "#d49c55");
  for (let i = 0; i < 14; i++) {
    const x = baseX - 145 + i * 21;
    path(
      [
        [x, 461],
        [x + 10, 447],
      ],
      null,
      "#68583e",
      5,
    );
  }
  label("↔", baseX, 441, "#f5e1b4", 18, "center");
  rect(560, 70, 410, 416, "#343c39");
  label("DISPLACEMENT", 581, 105, "#f3e7c7", 17);
  const drawTrace = (row, color, offset) => {
    if (row.length < 2) return;
    path(
      row.map((v, i) => [
        585 + (360 * i) / 179,
        offset - Nature.clamp(v, -75, 75) * 0.59,
      ]),
      null,
      color,
      2,
    );
  };
  for (let i = 0; i < 3; i++) {
    const z = 168 + 110 * i;
    rect(579, z - 42, 373, 89, "#eee6ce");
    for (let j = 0; j < 10; j++) {
      const x = 585 + j * 40;
      path(
        [
          [x, z - 41],
          [x, z + 45],
        ],
        null,
        "#b7b09c80",
        1,
      );
    }
    for (const d of [-25, 0, 25])
      path(
        [
          [580, z + d],
          [951, z + d],
        ],
        null,
        "#9e9a8877",
        1,
      );
    if (i === 2 && pinned) {
      g.setLineDash([6, 4]);
      drawTrace(pinned, "#514c4a99", z);
      g.setLineDash([]);
    }
    drawTrace(
      trace.map((a) => a[i]),
      colors[i],
      z,
    );
    label("L" + (i + 1), 587, z - 18, colors[i], 13);
  }
  label("BASE  " + base.toFixed(1), 32, 541, "#474a3f", 17);
  label("ROOF PEAK  " + peak.toFixed(1), 281, 541, "#474a3f", 17);
  label(
    pinned ? "DASHED  /  PINNED ROOF" : "LIVE RECORDER",
    565,
    541,
    "#474a3f",
    16,
  );
  reading(
    "Base " +
      base.toFixed(1) +
      " · roof " +
      model.x[2].toFixed(1) +
      " · maximum roof excursion " +
      peak.toFixed(1),
  );
}
function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
  last = null;
  acc = 0;
}
function advance(dt) {
  if (pulsing) {
    elapsed += dt;
    goal = Model.pulse(elapsed);
    if (elapsed >= 2) pulsing = false;
  }
  base = drag || pulsing ? goal : goal * Math.exp(-dt * 11);
  goal = base;
  Model.step(model, base, (base - previous) / dt, stiff, damp, dt);
  previous = base;
  peak = Math.max(peak, Math.abs(model.x[2]));
  if (++steps % 4 === 0) {
    trace.push(model.x.slice());
    if (trace.length > 180) trace.shift();
  }
}
function start() {
  if (frame) return;
  function tick(stamp) {
    if (last === null) last = stamp;
    acc += Math.min(0.08, (stamp - last) / 1000);
    last = stamp;
    while (acc >= 1 / 120) {
      advance(1 / 120);
      acc -= 1 / 120;
    }
    draw();
    if (
      drag ||
      pulsing ||
      Math.abs(base) > 0.03 ||
      model.x.some((x, i) => Math.abs(x) + Math.abs(model.v[i]) > 0.06)
    )
      frame = requestAnimationFrame(tick);
    else stop();
  }
  frame = requestAnimationFrame(tick);
}
function pulse() {
  stop();
  model = Model.initial();
  goal = base = previous = peak = elapsed = steps = 0;
  trace = Array.from({ length: 180 }, () => [0, 0, 0]);
  drag = null;
  pulsing = true;
  Studio.showScene(Nature.canvas);
  start();
  draw();
  Studio.status("Repeating the reference ground pulse.");
}
function reset() {
  stop();
  model = Model.initial();
  goal = base = previous = peak = elapsed = steps = 0;
  drag = null;
  pulsing = false;
  trace = Array.from({ length: 180 }, () => [0, 0, 0]);
  pinned = null;
  stiff = 40;
  damp = 1.4;
  el("spring").value = 40;
  el("springOut").value = 40;
  el("damping").value = 14;
  el("dampingOut").value = "1.4";
}
Nature.range("spring", (n) => {
  stiff = n;
  draw();
});
Nature.range(
  "damping",
  (n) => {
    damp = n / 10;
    draw();
  },
  (v) => (v / 10).toFixed(1),
);
el("pulse").onclick = pulse;
el("pin").onclick = () => {
  pinned = trace.map((row) => row[2]);
  draw();
  Studio.status("Roof trace pinned to the lower recorder.");
};
Nature.bind(draw, reset, "quake-desk", {
  down(x, y) {
    if (x < 543 && y > 397 && y < 482) {
      pulsing = false;
      drag = { x, b: base };
      start();
    }
  },
  move(x) {
    if (drag) {
      goal = Nature.clamp(drag.b + (x - drag.x) / 1.6, -55, 55);
      base = goal;
    }
  },
  up() {
    drag = null;
    start();
  },
  key(k) {
    if (k === " ") {
      pulse();
      return true;
    }
    if (k === "ArrowLeft" || k === "ArrowRight") {
      pulsing = false;
      goal = base = Nature.clamp(
        base + (k === "ArrowLeft" ? -20 : 20),
        -55,
        55,
      );
      start();
      return true;
    }
  },
});
