const { el, g, rect, path, dot, label, circle, clamp, reading } = B;
let magnets, probe, lines, progress, current;
function draw() {
  B.board("#e8e7c6", "#c4cea7");
  for (let j = 0; j < 20; j++) {
    const row = [];
    for (let x = 0; x <= 1000; x += 10)
      row.push([
        x,
        35 * j +
          17 * Math.sin(x / 118 + j * 0.28) +
          20 * Math.sin(x / 260 - j * 0.3),
      ]);
    path(row, null, "#6b8a5941", 1.3);
  }
  for (let n = 0; n < 125; n++) {
    const x = B.seed(n + 7) * 1000,
      y = 70 + B.seed(n + 700) * 453;
    path(
      [
        [x - 4, y],
        [x - 1, y - 7],
        [x + 2, y],
        [x + 6, y - 4],
      ],
      null,
      "#5c80563b",
      1,
    );
    if (n % 9 === 1) dot(x, y - 8, 3, "#d4ad70");
  }
  rect(22, 16, 257, 39, "#f8f2d6e8");
  label("FIELD SURVEY / NORTH UP", 36, 42, "#466953", 14);
  path(
    [
      [943, 60],
      [943, 24],
      [935, 39],
      [943, 33],
      [950, 39],
    ],
    null,
    "#416758",
    3,
  );
  label("N", 963, 37, "#416758", 15);
  for (let y = 103; y < 515; y += 52)
    for (let x = 62; x < 965; x += 64) {
      const [u, v] = Model.unit(magnets, x, y);
      path(
        [
          [x - u * 6, y - v * 6],
          [x + u * 6, y + v * 6],
        ],
        null,
        "#5e7d6899",
        1.7,
      );
      dot(x + u * 6, y + v * 6, 1.8, "#63836d");
    }
  lines.forEach((p, i) =>
    path(p, null, ["#3a7d77", "#a76549", "#787fb0"][i % 3], 3),
  );
  if (current)
    path(
      current.slice(0, Math.max(1, Math.ceil(current.length * progress))),
      null,
      "#a04f38",
      4,
    );
  magnets.forEach((m, i) => {
    g.save();
    g.translate(m.x, m.y);
    g.rotate(m.a);
    rect(-47, -16, 94, 32, "#4c575c");
    rect(-45, -14, 44, 28, "#4d7881");
    rect(1, -14, 44, 28, "#bd654c");
    path(
      [
        [-45, -10],
        [45, -10],
      ],
      null,
      "#fff8d98c",
      2,
    );
    label("S", -22, 6, "#fff2cd", 16, "center");
    label("N", 22, 6, "#fff2cd", 16, "center");
    g.restore();
    label(i ? "E" : "W", m.x, m.y + 39, "#46634b", 13, "center");
  });
  const [u, v] = Model.unit(magnets, ...probe);
  const [x, y] = probe;
  dot(x, y, 36, "#9f875b", "#4d5d4c", 3);
  dot(x, y, 30, "#f5eed2", "#ddcca2", 2);
  path(
    [
      [x + 25 * u, y + 25 * v],
      [x - 6 * v, y + 6 * u],
      [x - 5 * u, y - 5 * v],
      [x + 6 * v, y - 6 * u],
    ],
    "#b75440",
  );
  path(
    [
      [x - 25 * u, y - 25 * v],
      [x - 6 * v, y + 6 * u],
      [x + 5 * u, y + 5 * v],
      [x + 6 * v, y - 6 * u],
    ],
    "#4c7180",
  );
  dot(x, y, 3, "#e8c976");
  rect(0, 542, 1000, 58, "#304d40");
  const deg = ((Math.atan2(u, -v) * 180) / Math.PI + 360) % 360;
  label(
    "NEEDLE   " + (u || v ? Math.round(deg) + "°" : "indeterminate"),
    34,
    578,
    "#f3e8c4",
    18,
  );
  label("INKED RUNS   " + lines.length, 962, 578, "#c4dec9", 17, "right");
  reading(
    (u || v ? "Bearing " + Math.round(deg) + "°" : "Field cancellation") +
      " · " +
      lines.length +
      " retained lines · compass " +
      Math.round(x) +
      ", " +
      Math.round(y),
  );
}
function reset() {
  magnets = [
    { x: 285, y: 268, a: -0.23 },
    { x: 735, y: 340, a: 2.55 },
  ];
  probe = [499, 222];
  lines = [];
  current = null;
  progress = 0;
  el("tool").value = "probe";
  el("which").value = "0";
}
function clear() {
  B.stop();
  lines = [];
  current = null;
  draw();
}
function move(x, y) {
  x = clamp(x, 65, 935);
  y = clamp(y, 94, 493);
  if (el("tool").value === "probe") {
    probe = [x, y];
  } else {
    const m = magnets[Number(el("tool").value)];
    m.x = x;
    m.y = y;
    clear();
  }
  draw();
}
function retainCurrentLine() {
  if (!current) return;
  lines.push(current);
  if (lines.length > 18) lines.shift();
  current = null;
}
function ink() {
  retainCurrentLine();
  current = Model.trace(magnets, ...probe);
  progress = 0;
  B.play(
    1,
    (dt, t) => {
      progress = Math.min(1, t);
    },
    draw,
    retainCurrentLine,
  );
  draw();
}
B.button("clear", clear);
B.button("flip", () => {
  magnets[Number(el("which").value)].a += Math.PI;
  clear();
});
B.button("turn", () => {
  magnets[Number(el("which").value)].a += Math.PI / 4;
  clear();
});
B.button("trace", ink);
B.bind(draw, reset, "compass-meadow", {
  down: move,
  move,
  key(k) {
    if (k === " ") {
      ink();
      return true;
    }
    const d = {
      ArrowLeft: [-12, 0],
      ArrowRight: [12, 0],
      ArrowUp: [0, -12],
      ArrowDown: [0, 12],
    }[k];
    if (d) {
      const m = magnets[Number(el("tool").value)];
      const [x, y] = el("tool").value === "probe" ? probe : [m.x, m.y];
      move(x + d[0], y + d[1]);
      return true;
    }
  },
});
