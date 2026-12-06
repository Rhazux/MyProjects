const { el, rect, path, dot, label, reading, clamp } = B,
  { W, H } = Model;
const X = 48,
  Y = 88,
  S = 33;
let heat, heaters, seams, cursor, conduct, acc;
function pair(i, axis) {
  return axis === "east"
    ? i % W < W - 1
      ? i + 1
      : -1
    : i < W * (H - 1)
      ? i + W
      : -1;
}
function draw() {
  B.board("#e1c49c", "#c3a78a");
  rect(33, 72, W * S + 30, H * S + 30, "#866f64");
  rect(41, 81, W * S + 14, H * S + 14, "#d4c3a2");
  label("THERMAL GLAZE / TEST PANEL", 41, 45, "#5d4548", 19);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        xx = X + x * S,
        yy = Y + y * S;
      rect(xx + 1, yy + 1, S - 2, S - 2, Model.color(heat[i]));
      path(
        [
          [xx + 4, yy + S - 6],
          [xx + 4, yy + 4],
          [xx + S - 7, yy + 4],
        ],
        null,
        "#f7eed024",
        1,
      );
      if (heaters.has(i)) {
        path(
          [
            [xx + 7, yy + 22],
            [xx + 12, yy + 12],
            [xx + 16, yy + 22],
            [xx + 20, yy + 12],
            [xx + 25, yy + 22],
          ],
          null,
          "#f7d692",
          2.4,
        );
      }
      if (seams.has(Model.key(i, i + 1)))
        path(
          [
            [xx + S, yy],
            [xx + S, yy + S],
          ],
          null,
          "#fff5cd",
          5,
        );
      if (seams.has(Model.key(i, i + W)))
        path(
          [
            [xx, yy + S],
            [xx + S, yy + S],
          ],
          null,
          "#fff5cd",
          5,
        );
    }
  const cx = X + S * ((cursor % W) + 0.5),
    cy = Y + S * (Math.floor(cursor / W) + 0.5);
  dot(cx, cy, 11, null, "#f9f2d5", 2);
  path(
    [
      [cx - 16, cy],
      [cx - 8, cy],
    ],
    null,
    "white",
    2,
  );
  path(
    [
      [cx + 8, cy],
      [cx + 16, cy],
    ],
    null,
    "white",
    2,
  );
  rect(866, 82, 102, 468, "#433e47");
  label("PROBE", 917, 122, "#f2dfbd", 14, "center");
  label((20 + heat[cursor]).toFixed(1), 917, 159, "#f6d794", 22, "center");
  label("°C", 917, 188, "#dbc39d", 16, "center");
  for (let j = 0; j < 90; j++)
    rect(903, 215 + j * 2.6, 28, 3, Model.color(120 * (1 - j / 89) ** 2));
  label("HOT", 917, 207, "#edcb9b", 12, "center");
  label("ROOM", 917, 475, "#edcb9b", 12, "center");
  label("Q", 917, 521, "#dbbb91", 22, "center", true);
  reading(
    "Probe " +
      ((cursor % W) + 1) +
      ", " +
      (Math.floor(cursor / W) + 1) +
      " · " +
      (20 + heat[cursor]).toFixed(1) +
      " °C · " +
      heaters.size +
      " heaters · " +
      seams.size +
      " insulating edges",
  );
}
function reset() {
  cursor = 6 + W * 6;
  conduct = 65;
  heaters = new Set([cursor, 6 + W * 8, 17 + W * 8]);
  seams = new Set();
  for (let y = 2; y < 12; y++)
    if (y !== 8) seams.add(Model.key(11 + W * y, 12 + W * y));
  heat = Array(W * H).fill(0);
  for (const i of heaters) heat[i] = 56;
  B.set("conduct", 65, (v) => v + "%");
  el("axis").value = "east";
  el("tool").value = "heater";
  acc = 0;
}
function single() {
  heat = Model.advance(heat, W, H, seams, conduct * 0.0019);
}
function cool() {
  acc = 0;
  B.play(
    5,
    (dt) => {
      acc += dt;
      while (acc >= 0.08) {
        single();
        acc -= 0.08;
      }
    },
    draw,
  );
}
function fire() {
  if (!heaters.size) {
    B.status("Place a heater on the glaze first.");
    return;
  }
  for (const i of heaters) heat[i] = Math.min(180, heat[i] + 120);
  cool();
  draw();
}
function mark(i) {
  cursor = i;
  const tool = el("tool").value,
    j = pair(i, el("axis").value);
  if (tool === "heater") heaters.add(i);
  if (tool === "seam" && j >= 0) seams.add(Model.key(i, j));
  if (tool === "erase") {
    heaters.delete(i);
    for (const n of [i - 1, i + 1, i - W, i + W]) seams.delete(Model.key(i, n));
  }
  draw();
}
function paint(x, y) {
  const a = Math.floor((x - X) / S),
    b = Math.floor((y - Y) / S);
  if (a >= 0 && a < W && b >= 0 && b < H) mark(a + b * W);
}
B.range(
  "conduct",
  (n) => {
    conduct = n;
    draw();
  },
  (v) => v + "%",
);
B.button("pulse", fire);
B.button("run", cool);
B.button("step", () => {
  B.stop();
  single();
  draw();
});
B.button("zero", () => {
  B.stop();
  heat.fill(0);
  draw();
});
B.bind(draw, reset, "thermal-tile", {
  down: paint,
  move: paint,
  key(k) {
    const d = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[k];
    if (d) {
      cursor =
        clamp((cursor % W) + d[0], 0, W - 1) +
        W * clamp(Math.floor(cursor / W) + d[1], 0, H - 1);
      return true;
    }
    if (k === " ") {
      mark(cursor);
      return true;
    }
  },
});
