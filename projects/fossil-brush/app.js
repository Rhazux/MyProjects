const { g, el, path, rect, dot, label, gradient, seed, reading } = Nature;
const ox = 47,
  oy = 97;
let cover, radius, cursor, finds, active, last;
function shell(x, y) {
  const points = [];
  for (let i = 0; i <= 200; i++) {
    const a = i * 0.079,
      r = 4 + 3.45 * a;
    points.push([x + r * Math.cos(a), y + 0.86 * r * Math.sin(a)]);
    if (i > 95 && i % 3 === 0) {
      const r0 = r - 9;
      path(
        [
          [x + r0 * Math.cos(a - 0.1), y + 0.86 * r0 * Math.sin(a - 0.1)],
          [x + r * Math.cos(a), y + 0.86 * r * Math.sin(a)],
        ],
        null,
        "#5d402c",
        2.4,
      );
    }
  }
  path(points, null, "#6b4c32", 5);
}
function fern(x, y) {
  path(
    [
      [x - 65, y + 57],
      [x - 8, y + 7],
      [x + 54, y - 54],
    ],
    null,
    "#504833",
    5,
  );
  for (let i = 0; i < 15; i++) {
    const a = i / 15,
      cx = x - 51 + 100 * a,
      cy = y + 45 - 92 * a,
      l = 13 + 23 * Math.sin(a * Math.PI);
    for (const d of [-1, 1]) {
      const tx = cx + d * l * 0.75 + 4,
        ty = cy + d * l * 0.77 - 10;
      path(
        [
          [cx, cy],
          [cx + d * l * 0.11, cy + d * l * 0.62 - 9],
          [tx, ty],
          [cx + d * l * 0.6, cy + d * l * 0.15],
        ],
        "#696542",
        "#534e34",
        1,
      );
    }
  }
}
function bug(x, y) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.3);
  g.fillStyle = "#674c37";
  g.beginPath();
  g.ellipse(0, 0, 32, 49, 0, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 12; i++) {
    const yy = -34 + i * 6,
      w = 28 * Math.sqrt(Math.max(0, 1 - (yy / 49) ** 2));
    path(
      [
        [-w, yy - 3],
        [-9, yy + 4],
        [0, yy + 1],
        [9, yy + 4],
        [w, yy - 3],
      ],
      null,
      "#c6a575",
      2.4,
    );
  }
  dot(-13, -30, 4, "#352c26");
  dot(13, -30, 4, "#352c26");
  g.restore();
}
function draw() {
  rect(0, 0, 1000, 600, "#282e2a");
  label("PREPARATION TRAY", 30, 47, "#e8dcc0", 24);
  label("MATRIX   /   LIMESTONE", 693, 45, "#d1c49f", 17);
  rect(29, 78, 717, 439, "#534c3e");
  rect(38, 88, 698, 418, "#ad9472");
  rect(ox, oy, 680, 400, gradient(oy, 400, "#c6ab83", "#9b805f"));
  for (let i = 0; i < 900; i++) {
    const x = ox + seed(i + 8) * 680,
      y = oy + seed(i + 1111) * 400;
    path(
      [
        [x, y],
        [x + 2 + seed(i + 42) * 4, y + 1],
      ],
      null,
      i % 2 ? "#715b4144" : "#ebdbb75c",
      1.3,
    );
  }
  const positions = Model.spots.map(([a, b]) => [ox + a * 680, oy + b * 400]);
  shell(...positions[0]);
  fern(...positions[1]);
  bug(...positions[2]);
  cover.forEach((v, i) => {
    if (v < 0.005) return;
    const x = ox + (i % 68) * 10,
      y = oy + Math.floor(i / 68) * 10;
    g.globalAlpha = v;
    const z = Math.round(seed(i) * 12);
    rect(
      x,
      y,
      10.2,
      10.2,
      "rgb(" + (192 + z) + "," + (157 + z) + "," + (111 + z) + ")",
    );
    dot(x + seed(i + 6) * 9, y + seed(i + 10) * 8, 1.3, "#a5825d");
    g.globalAlpha = 1;
  });
  dot(cursor[0] + ox, cursor[1] + oy, radius, null, "#fff6d2", 2);
  dot(cursor[0] + ox, cursor[1] + oy, 3, "#4e4b38");
  label("FIELD LEDGER", 769, 119, "#e5d4ac", 22);
  Model.spots.forEach((sp, i) => {
    const y = 162 + 108 * i,
      n = Model.exposed(cover, i);
    label("SPECIMEN 0" + (i + 1), 770, y, "#cdb089", 14);
    label(
      finds[i] ? sp[2] : "Uncatalogued",
      770,
      y + 31,
      finds[i] ? "#fbe4a9" : "#c4c6b5",
      22,
      "left",
      true,
    );
    rect(770, y + 43, 165, 5, "#5b6355");
    rect(770, y + 43, 165 * n, 5, "#d7ad64");
    label(Math.round(n * 100) + "% exposed", 770, y + 72, "#c4c6b5", 14);
  });
  label("0", 48, 547, "#c6bea8", 13);
  for (let i = 0; i < 7; i++) {
    const x = 66 + 26 * i;
    rect(x, 531, 26, 6, i % 2 ? "#797a6b" : "#d4cbb3");
  }
  label("JACKET  18-A", 552, 548, "#d2c8a9", 16);
  reading(
    finds.filter(Boolean).length +
      " / 3 specimens catalogued · brush radius " +
      radius,
  );
}
function sweep(x, y) {
  cursor = [Nature.clamp(x, 0, 680), Nature.clamp(y, 0, 400)];
  const start = last || cursor,
    n = Math.max(
      1,
      Math.ceil(Math.hypot(cursor[0] - start[0], cursor[1] - start[1]) / 12),
    );
  for (let i = 1; i <= n; i++)
    Model.brush(
      cover,
      start[0] + ((cursor[0] - start[0]) * i) / n,
      start[1] + ((cursor[1] - start[1]) * i) / n,
      radius,
    );
  last = cursor;
}
function reset() {
  cover = Model.initial();
  radius = 54;
  active = 0;
  cursor = [163, 156];
  finds = [false, false, false];
  last = null;
  el("width").value = radius;
  el("widthOut").value = radius;
}
Nature.range("width", (n) => {
  radius = n;
  draw();
});
el("catalog").onclick = () => {
  let n = 0;
  finds = finds.map((v, i) => {
    if (!v && Model.exposed(cover, i) >= 0.72) {
      n++;
      return true;
    }
    return v;
  });
  draw();
  Studio.status(
    n
      ? n + " new specimen entered in the field ledger."
      : "Brush more of a specimen’s outline to identify it.",
  );
};
el("guide").onclick = () => {
  active = (active + 1) % 3;
  cursor = Model.spots[active].slice(0, 2).map((v, i) => v * (i ? 400 : 680));
  draw();
  Studio.status("Brush centered on specimen " + (active + 1) + ".");
};
let dragging = false;
Nature.bind(draw, reset, "fossil-brush", {
  down(x, y) {
    dragging = x >= ox && x <= ox + 680 && y >= oy && y <= oy + 400;
    last = null;
    if (dragging) sweep(x - ox, y - oy);
  },
  move(x, y) {
    if (dragging) sweep(x - ox, y - oy);
  },
  up() {
    last = null;
    dragging = false;
  },
  key(k) {
    if (k === " ") {
      last = null;
      sweep(...cursor);
      return true;
    }
    const d = {
      ArrowLeft: [-16, 0],
      ArrowRight: [16, 0],
      ArrowUp: [0, -16],
      ArrowDown: [0, 16],
    }[k];
    if (d) {
      cursor = [
        Nature.clamp(cursor[0] + d[0], 0, 680),
        Nature.clamp(cursor[1] + d[1], 0, 400),
      ];
      return true;
    }
  },
});
