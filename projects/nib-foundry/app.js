"use strict";
(() => {
  const {
    by,
    surface,
    ctx,
    rect,
    poly,
    line,
    circle,
    label,
    action,
    input,
    announce,
    clamp,
  } = Arts;
  let lines, active, rules, hand;
  const bounds = (x, y) => [clamp(x, 37, 616), clamp(y, 81, 390)];
  function style(points) {
    return {
      points,
      angle: +by("angle").value,
      width: +by("width").value,
      ink: by("ink").value,
    };
  }
  function draw() {
    Plate.frame(
      "#453e40",
      "BROAD EDGE / SPECIMEN",
      lines.length + " STROKES",
      "#e9d8bd",
    );
    rect(23, 60, 613, 345, "#f1e2bd");
    rect(31, 67, 598, 330, "#f7eacd");
    if (rules) {
      for (let j = 0; j < 3; j++) {
        line(44, 131 + j * 86, 614, 131 + j * 86, "#bd827c99", 1);
        line(44, 174 + j * 86, 614, 174 + j * 86, "#929f9a99", 1);
      }
      for (let i = 0; i < 14; i++)
        line(54 + i * 39, 84, 38 + i * 39, 390, "#a4a58c3b", 1);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(31, 67, 598, 330);
    ctx.clip();
    for (const s of lines) {
      if (s.points.length === 1) {
        const p = s.points[0],
          v = Model.corners(p, p, s.angle, s.width);
        line(...v[0], ...v[1], s.ink, 1.8);
      }
      for (let i = 1; i < s.points.length; i++) {
        poly(
          Model.corners(s.points[i - 1], s.points[i], s.angle, s.width),
          s.ink,
          s.ink,
          1,
        );
      }
    }
    ctx.restore();
    rect(653, 61, 125, 343, "#292f34");
    label("NIB FACE", 714, 94, "#d8c39c", 13, "center");
    ctx.save();
    ctx.translate(714, 198);
    ctx.rotate((+by("angle").value * Math.PI) / 180);
    const w = +by("width").value;
    poly(
      [
        [-w / 2, -8],
        [w / 2, -8],
        [w / 2 - 3, 35],
        [0, 62],
        [-w / 2 + 3, 35],
      ],
      "#bc9a67",
      "#e5c992",
      2,
    );
    line(0, -8, 0, 29, "#514534", 2);
    circle(0, 31, 3, "#514534");
    line(-w / 2, -8, w / 2, -8, "#fce4a9", 3);
    ctx.restore();
    label(
      by("angle").value + "°",
      714,
      294,
      "#f5dfb6",
      25,
      "center",
      "Georgia",
    );
    label(by("width").value + " px", 714, 320, "#c4c6b6", 14, "center");
    line(30, 423, 775, 423, "#827a70", 1);
    label("STROKE LIBRARY", 35, 455, "#d5c9b5", 13);
    const c = by("ink").value;
    for (let i = 0; i < 8; i++) {
      const pts = Model.corners(
        [209 + i * 42, 451],
        [228 + i * 42, 438],
        +by("angle").value,
        4 + i * 2,
      );
      poly(pts, "#dfcdb0");
    }
    rect(700, 437, 68, 24, c);
    by("widthOut").value = by("width").value + " px";
    by("angleOut").value = by("angle").value + "°";
    by("guides").setAttribute("aria-pressed", rules);
  }
  function reset() {
    rules = true;
    active = null;
    hand = 0;
    by("angle").value = 38;
    by("width").value = 23;
    by("ink").value = "#292e31";
    const strokes = [
      [
        [78, 221],
        [96, 211],
        [126, 134],
        [132, 115],
        [117, 122],
        [87, 211],
        [77, 250],
        [88, 265],
        [108, 254],
        [147, 200],
      ],
      Model.oval(199, 213),
      [
        [220, 258],
        [242, 238],
        [268, 174],
        [281, 160],
        [273, 199],
        [257, 249],
        [270, 259],
        [289, 244],
        [319, 190],
        [309, 236],
        [309, 255],
        [323, 257],
        [353, 224],
        [375, 190],
      ],
      Model.oval(406, 214),
      [
        [429, 254],
        [450, 226],
        [479, 156],
        [493, 126],
        [486, 121],
        [472, 140],
        [447, 217],
        [444, 246],
        [456, 255],
        [474, 245],
        [501, 213],
      ],
      [
        [483, 267],
        [515, 258],
        [544, 260],
        [563, 270],
      ],
    ];
    lines = strokes.map((p) => style(p));
    draw();
    announce("Example specimen loaded.");
  }
  Plate.pencil(
    {
      start(x, y) {
        active = null;
        if (x > 638 || y < 62 || y > 405) return;
        if (lines.length >= 64) {
          announce("Lift a stroke to make room.");
          return;
        }
        active = style([bounds(x, y)]);
        lines.push(active);
      },
      move(x, y) {
        if (active) Model.sample(active.points, bounds(x, y));
      },
      end(x, y) {
        if (active) Model.sample(active.points, bounds(x, y));
        active = null;
      },
    },
    draw,
  );
  for (const id of ["width", "angle", "ink"]) input(id, draw);
  action("sample", () => {
    if (lines.length < 64)
      lines.push(
        style(Model.oval(95 + (hand++ % 6) * 92, 185 + (hand % 2) * 72)),
      );
    draw();
  });
  action("undo", () => {
    lines.pop();
    active = null;
    draw();
  });
  action("blank", () => {
    lines = [];
    active = null;
    hand = 0;
    draw();
    announce("Blank specimen ready for your hand.");
  });
  action("guides", () => {
    rules = !rules;
    draw();
  });
  action("save", () =>
    Plate.saveRegion("broad-edge-specimen", 31, 67, 598, 330),
  );
  action("reset", reset);
  reset();
})();
