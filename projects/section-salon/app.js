const { g, el, path, rect, dot, label, gradient, reading } = Nature;
let solid, turn, tilt, depth, reference, drag;
const iso = ([x, y, z]) => [
  275 + 83 * x - 60 * z,
  282 - 80 * y + 29 * x + 35 * z,
];
const sheet = (q) => q.map(([x, y]) => [746 + x * 97, 288 - y * 97]);
function draw() {
  const cut = Model.section(solid, turn, tilt, depth / 100),
    m = Model.shapes[solid];
  rect(0, 0, 1000, 600, "#25253d");
  rect(25, 75, 495, 445, gradient(75, 445, "#303751", "#1d2133"));
  rect(545, 75, 430, 445, "#f1e7d2");
  label("SPECIMEN CASE", 28, 46, "#cfccdf", 21);
  label("SECTION SHEET", 546, 46, "#e8dece", 21);
  for (let i = -4; i <= 4; i++) {
    path([iso([i / 2, -1.5, -2]), iso([i / 2, -1.5, 2])], null, "#5a56644d", 1);
    path([iso([-2, -1.5, i / 2]), iso([2, -1.5, i / 2])], null, "#5a56644d", 1);
  }
  const faces = m.f
    .map((f, i) => ({
      f,
      i,
      z:
        f.reduce(
          (a, j) => a + m.v[j][0] * 0.5 + m.v[j][2] * 0.7 + m.v[j][1] * 0.3,
          0,
        ) / f.length,
    }))
    .sort((a, b) => a.z - b.z);
  faces.forEach(({ f, i }) =>
    path(
      f.map((j) => iso(m.v[j])),
      ["#9c91c650", "#7aadc64b", "#c19ac64b", "#719cb657"][i % 4],
      "#bac3e7ae",
      2,
    ),
  );
  path(cut.plane.map(iso), "#f9c27125", "#ebb977a6", 1.3);
  path(
    cut.pairs.map((h) => iso(h.p)),
    "#ffc5788a",
    "#ffe3aa",
    3,
  );
  cut.pairs.forEach((h) => dot(...iso(h.p), 4, "#fff1c8"));
  g.save();
  g.beginPath();
  g.rect(546, 76, 428, 443);
  g.clip();
  for (let x = 552; x < 975; x += 24)
    path(
      [
        [x, 76],
        [x, 520],
      ],
      null,
      "#9d968738",
      1,
    );
  for (let y = 81; y < 520; y += 24)
    path(
      [
        [546, y],
        [975, y],
      ],
      null,
      "#9d968738",
      1,
    );
  path(
    [
      [546, 288],
      [974, 288],
    ],
    null,
    "#958f84",
    1,
  );
  path(
    [
      [746, 76],
      [746, 520],
    ],
    null,
    "#958f84",
    1,
  );
  if (reference) {
    g.setLineDash([6, 6]);
    path(sheet(reference), null, "#877397", 2, true);
    g.setLineDash([]);
  }
  const q = sheet(cut.pairs.map((h) => h.q));
  path(q, "#de985c70", "#835333", 3);
  q.forEach((p, i) => {
    dot(...p, 4, "#654235");
    label(String.fromCharCode(65 + i), p[0] + 7, p[1] - 6, "#654235", 13);
  });
  if (!q.length)
    label("Plane misses solid", 746, 278, "#715f62", 20, "center", true);
  g.restore();
  label(solid.toUpperCase() + "  /  " + turn + "°", 34, 559, "#d4cce1", 18);
  label("Area  " + cut.area.toFixed(2) + " u²", 552, 559, "#e8d9c4", 18);
  label(q.length + " vertices", 944, 559, "#e8d9c4", 16, "right");
  reading(
    q.length +
      " vertices · slice area " +
      cut.area.toFixed(2) +
      " square units" +
      (reference ? " · pinned outline shown dashed" : ""),
  );
}
function sync() {
  for (const [id, n] of Object.entries({ turn, tilt, depth })) {
    el(id).value = n;
    el(id + "Out").value = id === "depth" ? (n / 100).toFixed(2) : n + "°";
  }
  el("solid").value = solid;
}
function reset() {
  solid = "cube";
  turn = 35;
  tilt = 25;
  depth = 18;
  reference = null;
  sync();
}
for (const id of ["turn", "tilt", "depth"])
  el(id).oninput = () => {
    const n = Number(el(id).value);
    if (id === "turn") turn = n;
    if (id === "tilt") tilt = n;
    if (id === "depth") depth = n;
    sync();
    draw();
  };
el("solid").onchange = () => {
  solid = el("solid").value;
  draw();
};
el("pin").onclick = () => {
  const p = Model.section(solid, turn, tilt, depth / 100).pairs;
  if (p.length < 3) {
    Studio.status("Move the plane inside the solid to pin a section.");
    return;
  }
  reference = p.map((h) => h.q);
  draw();
  Studio.status("Outline pinned to the section sheet.");
};
el("centre").onclick = () => {
  depth = 0;
  sync();
  draw();
};
Nature.bind(draw, reset, "section-salon", {
  down(x, y) {
    drag = x < 522 ? { x, y, turn, depth } : null;
  },
  move(x, y) {
    if (drag) {
      turn = Nature.clamp(Math.round(drag.turn + (x - drag.x) * 0.5), 0, 180);
      depth = Nature.clamp(
        Math.round(drag.depth + (y - drag.y) * 0.65),
        -125,
        125,
      );
      sync();
    }
  },
  up() {
    drag = null;
  },
  key(k) {
    if (k === "ArrowLeft" || k === "ArrowRight")
      turn = Nature.clamp(turn + (k === "ArrowLeft" ? -5 : 5), 0, 180);
    else if (k === "ArrowUp" || k === "ArrowDown")
      depth = Nature.clamp(depth + (k === "ArrowUp" ? -5 : 5), -125, 125);
    else return false;
    sync();
    return true;
  },
});
