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
  let eye, origin, cells, word, colour, grid, drag;
  const cx = 327,
    cy = 226,
    scale = 340;
  const pv = (p) => {
    const [u, v] = Model.view(eye, p);
    return [cx + u * scale, cy - v * scale];
  };
  function design(text) {
    const c = document.createElement("canvas");
    c.width = 108;
    c.height = 39;
    const b = c.getContext("2d");
    b.fillStyle = "#000";
    b.font = "900 34px Arial";
    b.textAlign = "center";
    b.textBaseline = "middle";
    b.fillText(text, 54, 21, 106);
    const pixels = b.getImageData(0, 0, 108, 39).data,
      a = [];
    const uv = (x, y) => [-0.83 + (1.66 * x) / 108, 0.36 - (0.89 * y) / 39];
    for (let y = 0; y < 39; y++)
      for (let x = 0; x < 108; x++)
        if (pixels[(y * 108 + x) * 4 + 3] > 100) {
          a.push(
            [
              [x, y],
              [x + 1, y],
              [x + 1, y + 1],
              [x, y + 1],
            ].map(([u, v]) => Model.cast(origin, ...uv(u, v)).p),
          );
        }
    return a;
  }
  function draw() {
    Plate.frame("#252f37", "SIGHTLINE GALLERY", word, "#efe1bf");
    const box = [26, 57, 602, 366];
    ctx.save();
    ctx.beginPath();
    ctx.rect(...box);
    ctx.clip();
    rect(...box, "#c6c1ab");
    const far = [
        [-1.55, -1.08, 4],
        [1.55, -1.08, 4],
        [1.55, 1.35, 4],
        [-1.55, 1.35, 4],
      ],
      near = far.map(([x, y]) => [x, y, 0.45]),
      faces = ["#bca884", "#8d9fa1", "#dccfb2", "#acb6a8"];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      poly([far[i], far[j], near[j], near[i]].map(pv), faces[i]);
    }
    poly(far.map(pv), "#cec6a7", "#647977", 2);
    if (grid) {
      for (const z of [0.6, 0.8, 1, 1.3, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4]) {
        poly(
          far.map(([x, y]) => pv([x, y, z])),
          null,
          "#5c6e6b66",
          1,
        );
      }
      for (let a = 1; a < 8; a++) {
        const x = -1.55 + (3.1 * a) / 8;
        line(...pv([x, -1.08, 0.45]), ...pv([x, -1.08, 4]), "#69787088", 1);
        line(...pv([x, -1.08, 4]), ...pv([x, 1.35, 4]), "#69787055", 1);
      }
      for (let n = 1; n < 5; n++) {
        let y = -1.08 + ((1.35 + 1.08) * n) / 5;
        line(...pv([-1.55, y, 4]), ...pv([1.55, y, 4]), "#69787055", 1);
      }
    }
    for (const points of cells) poly(points.map(pv), colour, colour, 0.7);
    ctx.restore();
    rect(643, 57, 133, 366, "#33444b");
    label("EYE PLAN", 708, 90, "#eeddb7", 14, "center");
    rect(656, 118, 106, 119, "#203139");
    for (let j = 0; j < 5; j++)
      line(657, 119 + 28 * j, 762, 119 + 28 * j, "#425c62", 1);
    const ex = 708 + eye[0] * 37,
      ey = 193 - eye[1] * 68,
      ox = 708 + origin[0] * 37,
      oy = 193 - origin[1] * 68;
    circle(ox, oy, 8, null, "#eccca0", 2);
    circle(ex, ey, 4, "#ec9563");
    line(ex, ey, ex - 15, ey - 23, "#daaa7b", 1);
    line(ex, ey, ex + 15, ey - 23, "#daaa7b", 1);
    label("OFFSET", 708, 284, "#b8c5b9", 12, "center");
    label(
      Math.hypot(eye[0] - origin[0], eye[1] - origin[1]).toFixed(2),
      708,
      318,
      "#f1deb7",
      24,
      "center",
      "Georgia",
    );
    label("RING / TARGET", 708, 365, "#c3d0c0", 11, "center");
    label("DOT / VIEWER", 708, 387, "#c3d0c0", 11, "center");
    label("STENCIL  " + word, 32, 461, "#e9d8bd", 15);
    label("FIXED WALL PIGMENT", 770, 461, "#c6cfbf", 13, "right");
    by("grid").setAttribute("aria-pressed", grid);
    by("eye").value = Math.round(eye[0] * 100);
    by("height").value = Math.round(eye[1] * 100);
    by("eyeOut").value = eye[0].toFixed(2);
    by("heightOut").value = eye[1].toFixed(2);
  }
  function reset() {
    eye = [0, 0];
    origin = [0, 0];
    word = "PLAY";
    colour = "#df694c";
    grid = true;
    drag = null;
    by("sign").value = word;
    by("ink").value = colour;
    cells = design(word);
    draw();
    announce("Aligned with the original design eye.");
  }
  action("stamp", () => {
    const text = by("sign").value.trim().toUpperCase();
    if (!text) {
      announce("Enter lettering before projecting.");
      return;
    }
    const previous = origin;
    origin = eye.slice();
    const painted = design(text);
    if (!painted.length) {
      origin = previous;
      announce("The stencil contains no visible marks.");
      return;
    }
    word = text;
    cells = painted;
    colour = by("ink").value;
    draw();
    announce("Pigment fixed to the room from this eye.");
  });
  action("align", () => {
    eye = origin.slice();
    draw();
  });
  action("wander", () => {
    eye = [origin[0] > 0.25 ? -0.83 : 0.86, 0.23];
    draw();
  });
  action("grid", () => {
    grid = !grid;
    draw();
  });
  input("eye", () => {
    eye[0] = +by("eye").value / 100;
    draw();
  });
  input("height", () => {
    eye[1] = +by("height").value / 100;
    draw();
  });
  Arts.gesture(
    (x, y) => {
      drag = { x, y, p: eye.slice() };
    },
    (x, y) => {
      if (drag) {
        eye = [
          clamp(drag.p[0] + (x - drag.x) / 250, -1.15, 1.15),
          clamp(drag.p[1] + (drag.y - y) / 220, -0.55, 0.65),
        ];
        draw();
      }
    },
    () => {
      drag = null;
    },
  );
  action("save", () => Plate.saveRegion("anamorphic-room", 26, 57, 602, 366));
  action("reset", reset);
  reset();
})();
