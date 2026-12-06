const { el, g, rect, path, dot, label, circle, clamp, reading } = B;
const colors = ["#d69c51", "#53a99a", "#c2694e", "#dfd6ad"];
let load, pose, vel;
const freshVel = () => ({ trim: 0, heel: 0, draft: 0 });
function box(x, y, w, h, i) {
  rect(x, y, w, h, colors[i]);
  path(
    [
      [x + 2, y + 2],
      [x + w - 2, y + 2],
      [x + w - 2, y + h - 2],
      [x + 2, y + h - 2],
      [x + 2, y + 2],
    ],
    null,
    "#5d5c4d",
    2,
  );
  path(
    [
      [x + 3, y + 3],
      [x + w - 3, y + h - 3],
    ],
    null,
    "#6b67597a",
    2,
  );
  label(
    String(Model.masses[i]),
    x + w / 2,
    y + h * 0.68,
    "#fff8df",
    13,
    "center",
  );
}
function draw() {
  B.board("#c6d9cd", "#f0debd");
  dot(737, 78, 40, "#f7d29a");
  for (let j = 0; j < 2; j++) {
    const row = [];
    for (let x = 0; x <= 1000; x += 16)
      row.push([
        x,
        156 + j * 28 + 16 * Math.sin(x / 110 + j) + 6 * Math.cos(x / 31),
      ]);
    path([[0, 268], ...row, [1000, 268]], j ? "#80a49a" : "#99b6a4");
  }
  for (let x of [49, 111, 225, 739, 818, 904]) {
    const h = 32 + (x % 38);
    rect(x, 224 - h, 8, h, "#617e76");
    path(
      [
        [x + 4, 224 - h],
        [x + 4, 178 - h],
        [x + 41, 192 - h],
      ],
      null,
      "#637c75",
      3,
    );
  }
  rect(0, 231, 1000, 102, "#66a2a3");
  g.save();
  g.translate(482, 177 + pose.draft);
  g.rotate(pose.trim);
  path(
    [
      [-315, 4],
      [283, 4],
      [321, -14],
      [293, 35],
      [241, 65],
      [-240, 65],
      [-304, 38],
    ],
    "#364e52",
    "#233e45",
    4,
  );
  path(
    [
      [-294, 36],
      [276, 36],
      [241, 65],
      [-240, 65],
    ],
    "#a75d49",
  );
  path(
    [
      [-310, 3],
      [281, 3],
      [320, -14],
    ],
    null,
    "#ead1a2",
    6,
  );
  rect(-278, -39, 76, 37, "#f0d8a7");
  rect(-267, -32, 45, 13, "#567f83");
  rect(-262, -55, 12, 16, "#916347");
  const stack = {};
  load.forEach((v, i) => {
    if (!v.on) return;
    const x = 85 * v.bay;
    const n = stack[x] || 0;
    box(x - 30, -26 - 25 * n, 57, 24, i);
    stack[x] = n + 1;
  });
  for (let i = -2; i <= 2; i++) {
    path(
      [
        [i * 88, 9],
        [i * 88, 19],
      ],
      null,
      "#dbc58e",
      2,
    );
  }
  g.restore();
  for (let j = 0; j < 8; j++) {
    const row = [];
    for (let x = 0; x <= 1000; x += 10)
      row.push([x, 233 + j * 13 + 2 * Math.sin(x / 21 + j * 2)]);
    if (j === 0) path([[0, 338], ...row, [1000, 338]], "#518c9199");
    path(row, null, "#d1e4ce7a", 1.3);
  }
  rect(0, 334, 1000, 266, "#29494c");
  label("CARGO PLAN  /  AFT  →  BOW", 53, 372, "#e5d7ad", 16);
  const left = 65,
    top = 397;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 5; c++) {
      const x = left + c * 95,
        y = top + r * 44;
      rect(x, y, 89, 39, ["#3b5f60", "#476b65", "#3b5f60"][r]);
      const ids = load.flatMap((v, i) =>
        v.on && v.bay === c - 2 && v.side === r - 1 ? [i] : [],
      );
      ids.forEach((i, k) =>
        box(
          x + 4 + k * 16,
          y + 5,
          Math.min(66, 78 / Math.max(1, ids.length)),
          28,
          i,
        ),
      );
    }
  const sel = load[+el("crate").value];
  if (sel.on) {
    const x = left + (sel.bay + 2) * 95,
      y = top + (sel.side + 1) * 44;
    path(
      [
        [x - 1, y - 1],
        [x + 90, y - 1],
        [x + 90, y + 40],
        [x - 1, y + 40],
        [x - 1, y - 1],
      ],
      null,
      "#f8da88",
      3,
    );
  }
  label("PORT   /   CENTRE   /   STARBOARD", 65, 558, "#b8d4c3", 13);
  label("BOW-ON SECTION", 652, 372, "#e5d7ad", 16);
  g.save();
  g.translate(775, 430 + pose.draft * 0.6);
  g.rotate(pose.heel);
  path(
    [
      [-113, -17],
      [113, -17],
      [78, 54],
      [18, 69],
      [-49, 64],
      [-88, 41],
    ],
    "#b79469",
    "#eccea0",
    3,
  );
  path(
    [
      [-88, 20],
      [86, 20],
    ],
    null,
    "#a35645",
    4,
  );
  g.restore();
  path(
    [
      [604, 480],
      [944, 480],
    ],
    null,
    "#91ced0",
    3,
  );
  label("P", 627, 510, "#b8cebb", 15);
  label("S", 928, 510, "#b8cebb", 15);
  label(
    "HEEL  " + ((pose.heel * 180) / Math.PI).toFixed(1) + "°",
    775,
    549,
    "#e1cf9e",
    16,
    "center",
  );
  reading(
    "Displacement " +
      Math.round(Model.target(load).draft / 0.65) +
      " t · trim " +
      ((pose.trim * 180) / Math.PI).toFixed(1) +
      "° · heel " +
      ((pose.heel * 180) / Math.PI).toFixed(1) +
      "° · " +
      load.filter((v) => v.on).length +
      " aboard",
  );
}
function settle() {
  const target = Model.target(load);
  B.play(
    2.2,
    (dt) => {
      Model.approach(pose, vel, target, dt);
    },
    draw,
    () => {
      pose = target;
      vel = freshVel();
    },
  );
  draw();
}
function transfer(bay, side) {
  const i = +el("crate").value;
  load[i] = { bay, side, on: true };
  el("bay").value = bay;
  el("side").value = side;
  settle();
}
function reset() {
  load = Model.initial();
  pose = Model.target(load);
  vel = freshVel();
  el("crate").value = "0";
  el("bay").value = "2";
  el("side").value = "1";
}
B.button("load", () => transfer(+el("bay").value, +el("side").value));
B.button("ashore", () => {
  load[+el("crate").value].on = false;
  settle();
});
B.button("even", () => {
  load.forEach((v) => Object.assign(v, { bay: 0, side: 0 }));
  settle();
});
el("crate").onchange = draw;
B.bind(draw, reset, "ballast-bay", {
  down(x, y) {
    const c = Math.floor((x - 65) / 95),
      r = Math.floor((y - 397) / 44);
    if (c >= 0 && c < 5 && r >= 0 && r < 3) transfer(c - 2, r - 1);
  },
  key(k) {
    const d = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[k];
    if (d) {
      const v = load[+el("crate").value];
      transfer(clamp(v.bay + d[0], -2, 2), clamp(v.side + d[1], -1, 1));
      return true;
    }
  },
});
