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
  let doc, activeStroke;
  const paper = "#f6e8c7",
    lineCol = "#475451",
    red = "#bc725c",
    teal = "#6da092",
    gold = "#ceaa64";
  function illustration(i, variant) {
    const alt = variant % 2 === 1;
    if (i === 0) {
      const ear = alt ? teal : red;
      poly(
        [
          [168, 99],
          [153, 72],
          [123, 43],
          [127, 4],
          [174, 30],
          [201, 19],
          [229, 23],
          [273, 4],
          [270, 51],
          [251, 77],
          [245, 100],
        ],
        ear,
        lineCol,
        2.4,
      );
      poly(
        [
          [130, 12],
          [162, 32],
          [137, 44],
        ],
        "#e8bd93",
      );
      poly(
        [
          [261, 14],
          [253, 43],
          [232, 31],
        ],
        "#e8bd93",
      );
      poly(
        [
          [146, 54],
          [174, 62],
          [207, 84],
          [230, 62],
          [259, 50],
          [240, 84],
          [208, 98],
          [178, 82],
        ],
        paper,
      );
      for (const x of [173, 235]) {
        circle(x, 56, 6, paper, lineCol, 1.6);
        circle(x, 57, 2.9, lineCol);
      }
      poly(
        [
          [197, 77],
          [215, 77],
          [206, 85],
        ],
        lineCol,
      );
      line(206, 84, 206, 92, lineCol, 1.5);
      if (alt) {
        poly(
          [
            [170, 26],
            [183, 1],
            [202, 20],
            [210, 1],
            [232, 26],
          ],
          gold,
          lineCol,
          1.5,
        );
      } else {
        for (let n = 0; n < 3; n++)
          line(144, 70 + n * 4, 120 - n * 3, 67 + n * 5, lineCol, 1);
      }
    } else if (i === 1) {
      const c = alt ? "#8b85a1" : teal;
      poly(
        [
          [168, 0],
          [245, 0],
          [270, 17],
          [257, 50],
          [239, 44],
          [252, 100],
          [163, 100],
          [176, 44],
          [157, 54],
          [141, 26],
        ],
        c,
        lineCol,
        2.4,
      );
      for (let y = 21; y < 97; y += 13)
        line(179, y, 240, y, alt ? "#d2ad91" : "#ced1a3", 4);
      poly(
        [
          [168, 0],
          [204, 18],
          [188, 28],
        ],
        gold,
        lineCol,
        1.3,
      );
      poly(
        [
          [245, 0],
          [205, 18],
          [221, 27],
        ],
        gold,
        lineCol,
        1.3,
      );
      for (let n = 0; n < 4; n++) circle(207, 34 + n * 16, 2.6, lineCol);
      for (const [x, sign] of [
        [152, -1],
        [261, 1],
      ]) {
        line(x, 40, x + sign * 24, 69, lineCol, 4);
        line(x + sign * 24, 69, x + sign * 35, 57, lineCol, 3);
      }
    } else {
      const c = alt ? "#a07870" : gold;
      for (const [x, sign] of [
        [174, -1],
        [236, 1],
      ]) {
        poly(
          [
            [x - 12, 0],
            [x + 13, 0],
            [x + 11 + sign * 12, 32],
            [x + sign * 17, 66],
            [x - 8 + sign * 17, 66],
            [x - 7 + sign * 6, 28],
          ],
          c,
          lineCol,
          2,
        );
        const fx = x + sign * 17;
        for (let n = -1; n <= 1; n++)
          line(
            fx,
            63,
            fx + n * 15 + sign * 7,
            82 - Math.abs(n) * 4,
            lineCol,
            3,
          );
        if (alt)
          poly(
            [
              [fx - 12, 60],
              [fx + 10, 60],
              [fx + sign * 27, 71],
              [fx + sign * 26, 76],
              [fx - 12, 75],
            ],
            "#955e5a",
            lineCol,
            1.4,
          );
      }
    }
  }
  function paint(i) {
    const part = doc.parts[i];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 420, 102);
    ctx.clip();
    rect(0, 0, 420, 102, paper);
    for (let k = 0; k < 115; k++) {
      const x = (k * 127) % 420,
        y = (k * 31) % 102;
      line(x, y, x + 2, y, "#a98e6b24", 0.8);
    }
    if (part.plate >= 0) illustration(i, part.plate);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const st of part.strokes) {
      if (st.pts.length === 1) circle(...st.pts[0], st.width / 2, st.ink);
      else poly(st.pts, null, st.ink, st.width, false);
    }
    ctx.restore();
  }
  function transformed(i, x, y, sx, sy) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    paint(i);
    ctx.restore();
  }
  function draw() {
    Plate.frame(
      "#55525a",
      "FOLDED CREATURE CLUB",
      doc.revealed ? "THE REVEAL" : "PRIVATE PANEL",
      "#efe3c1",
    );
    for (let y = 60; y < 469; y += 17) line(16, y, 782, y - 3, "#615b60", 1);
    if (doc.revealed) {
      rect(62, 71, 468, 357, "#373e43");
      for (let i = 0; i < 3; i++) {
        transformed(i, 53, 64 + i * 116, 1.12, 116 / 102);
        if (i > 0) {
          ctx.setLineDash([6, 5]);
          line(53, 64 + i * 116, 523, 64 + i * 116, "#bbab8c", 1);
          ctx.setLineDash([]);
        }
      }
    } else {
      rect(43, 98, 499, 266, "#363d41");
      rect(38, 88, 499, 67, "#dac7a4");
      rect(38, 298, 499, 57, "#e1cfad");
      for (let j = 0; j < 4; j++)
        line(40, 93 + j * 4, 533, 93 + j * 4, "#beaa8c", 1);
      transformed(doc.active, 38, 151, 499 / 420, 150 / 102);
      for (const y of [151, 301]) {
        ctx.setLineDash([6, 4]);
        line(38, y, 537, y, "#987e69", 1);
        ctx.setLineDash([]);
        for (const x of [168, 245]) {
          let xx = 38 + (x * 499) / 420;
          poly(
            [
              [xx - 4, y + (y === 151 ? -7 : 7)],
              [xx + 4, y + (y === 151 ? -7 : 7)],
              [xx, y],
            ],
            "#a45f57",
          );
        }
      }
      label(
        Model.names[doc.active].toUpperCase() + " PANEL",
        56,
        133,
        "#785c52",
        13,
      );
      label("FOLD LINE", 517, 330, "#84685a", 11, "right");
    }
    rect(567, 68, 204, 345, "#e6d3ac");
    label("Passbook", 590, 107, "#544449", 25, "left", "Georgia");
    for (let i = 0; i < 3; i++) {
      const y = 144 + i * 71;
      circle(
        598,
        y + 8,
        11,
        doc.revealed || i === doc.active ? "#98705e" : "#d4c098",
      );
      label(String(i + 1), 598, y + 12, "#fff2d6", 12, "center");
      label(Model.names[i], 621, y + 9, "#594e4d", 17, "left", "Georgia");
      label(
        doc.revealed ? "UNFOLDED" : i === doc.active ? "IN HAND" : "FOLDED",
        621,
        y + 29,
        "#795f54",
        11,
      );
      line(590, y + 42, 747, y + 42, "#c0a789", 1);
    }
    label(
      doc.revealed ? "Whole sheet" : "Join the notches",
      591,
      387,
      "#5a514b",
      15,
      "left",
      "Georgia",
    );
    label("THREE-HAND DRAWING", 39, 460, "#dfd2b5", 13);
    label(
      doc.revealed ? "OPEN" : "PANEL " + (doc.active + 1) + " OF 3",
      763,
      460,
      "#dfd2b5",
      13,
      "right",
    );
    by("widthOut").value = by("width").value + " px";
  }
  function reset() {
    doc = Model.blank();
    doc.parts.forEach((p) => (p.plate = 0));
    doc.revealed = true;
    activeStroke = null;
    by("width").value = 5;
    by("ink").value = "#384849";
    draw();
    announce("Example creature unfolded.");
  }
  const pos = (x, y) => [
    clamp(((x - 38) * 420) / 499, 0, 420),
    clamp(((y - 151) * 102) / 150, 0, 102),
  ];
  Plate.pencil(
    {
      start(x, y) {
        activeStroke = null;
        if (doc.revealed || x < 38 || x > 537 || y < 151 || y > 301) return;
        const s = {
          ink: by("ink").value,
          width: +by("width").value,
          pts: [pos(x, y)],
        };
        if (Model.append(doc.parts[doc.active], s)) activeStroke = s;
      },
      move(x, y) {
        if (activeStroke && activeStroke.pts.length < 1000) {
          const p = pos(x, y),
            q = activeStroke.pts.at(-1);
          if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1)
            activeStroke.pts.push(p);
        }
      },
      end() {
        activeStroke = null;
      },
    },
    draw,
  );
  action("new", () => {
    doc = Model.blank();
    draw();
    announce("Draw a head or use a printed part.");
  });
  action("pass", () => {
    Model.pass(doc);
    draw();
    announce(
      doc.revealed
        ? "All three hands revealed."
        : "Pass the covered sheet. The " +
            Model.names[doc.active].toLowerCase() +
            " is ready.",
    );
  });
  action("reveal", () => {
    doc.revealed = true;
    draw();
  });
  action("refold", () => {
    doc.revealed = false;
    doc.active = 0;
    draw();
  });
  action("stamp", () => {
    if (doc.revealed) {
      announce("Refold the creature to edit a part.");
      return;
    }
    const p = doc.parts[doc.active];
    p.plate = (p.plate + 1) % 2;
    draw();
  });
  action("undo", () => {
    if (!doc.revealed) {
      const p = doc.parts[doc.active];
      if (p.strokes.length) p.strokes.pop();
      else p.plate = -1;
      draw();
    }
  });
  input("width", draw);
  action("save", () => {
    if (!doc.revealed) {
      announce("Unfold the creature before saving the whole sheet.");
      return;
    }
    const c = document.createElement("canvas");
    c.width = 470;
    c.height = 348;
    const g = c.getContext("2d");
    g.drawImage(surface, 53, 64, 470, 348, 0, 0, 470, 348);
    Studio.png(c, "folded-creature.png");
  });
  action("reset", reset);
  reset();
})();
