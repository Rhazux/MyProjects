const { el, g, rect, path, dot, label, circle, clamp, reading } = B;
const X = 56,
  Y = 105,
  W = 568,
  H = 382;
let pieces, analyzer, angle, thick, cross, drag;
const film = document.createElement("canvas");
film.width = 284;
film.height = 191;
const fc = film.getContext("2d");
let masks = new Uint16Array(film.width * film.height);
function template() {
  const pieces = [];
  for (let i = 0; i < 6; i++) {
    const a = i * 60;
    pieces.push({
      x: 284 + 68 * Math.cos((a * Math.PI) / 180),
      y: 192 + 68 * Math.sin((a * Math.PI) / 180),
      rotation: a,
      angle: (24 + i * 24) % 180,
      thick: 300 + i * 63,
      shape: "leaf",
    });
  }
  return pieces;
}
function mask() {
  for (let y = 0; y < film.height; y++)
    for (let x = 0; x < film.width; x++) {
      let b = 0;
      pieces.forEach((f, i) => {
        if (Model.inside(f, 2 * x + 1, 2 * y + 1)) b |= 1 << i;
      });
      masks[y * film.width + x] = b;
    }
  expose();
}
function expose() {
  const im = fc.createImageData(film.width, film.height),
    colors = new Map();
  for (let i = 0; i < masks.length; i++) {
    const k = masks[i];
    if (!colors.has(k))
      colors.set(
        k,
        Model.rgb(
          pieces.filter((_, idx) => k & (1 << idx)),
          analyzer,
        ),
      );
    const c = colors.get(k);
    im.data[i * 4] = c[0];
    im.data[i * 4 + 1] = c[1];
    im.data[i * 4 + 2] = c[2];
    im.data[i * 4 + 3] = 255;
  }
  fc.putImageData(im, 0, 0);
}
function draw() {
  B.board("#413e49", "#282e3a");
  for (let x = 0; x < 1000; x += 10)
    path(
      [
        [x, 0],
        [x - 170, 600],
      ],
      null,
      "#d4a89709",
      1,
    );
  label("TRANSMISSION PLATE", 39, 49, "#e8cdb5", 18);
  rect(36, 83, W + 40, H + 45, "#ba9b78");
  rect(45, 94, W + 22, H + 23, "#6b655e");
  g.drawImage(film, X, Y, W, H);
  const px = X + cross[0],
    py = Y + cross[1];
  path(
    [
      [px - 15, py],
      [px - 6, py],
    ],
    null,
    "#f8eaca",
    2,
  );
  path(
    [
      [px + 6, py],
      [px + 15, py],
    ],
    null,
    "#f8eaca",
    2,
  );
  path(
    [
      [px, py - 15],
      [px, py - 6],
    ],
    null,
    "#f8eaca",
    2,
  );
  path(
    [
      [px, py + 6],
      [px, py + 15],
    ],
    null,
    "#f8eaca",
    2,
  );
  for (const [x, y] of [
    [45, 92],
    [634, 92],
    [45, 501],
    [634, 501],
  ])
    dot(x, y, 4, "#e3ce9f", "#786c5c");
  const cx = 824,
    cy = 251;
  circle(cx, cy, 123, 123, "#262b36", "#ae9073", 4);
  circle(cx, cy, 95, 95, "#434751", "#d4b992", 2);
  for (let n = 0; n < 36; n++) {
    const a = (n * Math.PI) / 18;
    path(
      [
        [cx + Math.cos(a) * 102, cy + Math.sin(a) * 102],
        [
          cx + Math.cos(a) * (n % 3 === 0 ? 117 : 109),
          cy + Math.sin(a) * (n % 3 === 0 ? 117 : 109),
        ],
      ],
      null,
      "#c4b391",
      2,
    );
  }
  g.save();
  g.translate(cx, cy);
  g.rotate((-analyzer * Math.PI) / 180);
  for (let k = -75; k <= 75; k += 12) {
    const w = Math.sqrt(84 ** 2 - k ** 2);
    path(
      [
        [-w, k],
        [w, k],
      ],
      null,
      "#9faaa3",
      1.3,
    );
  }
  path(
    [
      [-85, 0],
      [85, 0],
    ],
    null,
    "#e3bd7d",
    4,
  );
  dot(106, 0, 8, "#d3a661");
  g.restore();
  label("ANALYZER", cx, 66, "#ddd1b7", 16, "center");
  label(analyzer + "°", cx, 421, "#f2d9a8", 32, "center");
  label("FILM REGISTER", 47, 557, "#dbcbaf", 15);
  pieces.forEach((f, i) => {
    rect(
      234 + i * 39,
      539,
      31,
      23,
      "rgb(" + Model.rgb([f], analyzer).join(",") + ")",
    );
  });
  reading(
    pieces.length +
      (pieces.length === 1 ? " film" : " films") +
      " · analyzer " +
      analyzer +
      "° · glass transmission " +
      Math.round(Model.intensity([], analyzer, 550) * 100) +
      "%",
  );
}
function reset() {
  pieces = template();
  analyzer = 90;
  angle = 32;
  thick = 550;
  cross = [284, 192];
  drag = false;
  B.set("analyzer", 90, (v) => v + "°");
  B.set("angle", 32, (v) => v + "°");
  B.set("layers", 550, (v) => v + " nm");
  el("shape").value = "leaf";
  mask();
}
function stamp() {
  if (pieces.length >= 12) {
    B.status(
      "The register holds twelve films. Lift one before adding another.",
    );
    return;
  }
  pieces.push({
    x: cross[0],
    y: cross[1],
    rotation: angle,
    angle,
    thick,
    shape: el("shape").value,
  });
  mask();
  draw();
}
function turn(v) {
  analyzer = clamp(Math.round(v), 0, 180);
  B.set("analyzer", analyzer, (v) => v + "°");
  expose();
  draw();
}
function ring(x, y) {
  turn(((Math.atan2(251 - y, x - 824) * 180) / Math.PI + 180) % 180);
}
B.range("analyzer", turn, (v) => v + "°");
B.range(
  "angle",
  (v) => {
    angle = v;
  },
  (v) => v + "°",
);
B.range(
  "layers",
  (v) => {
    thick = v;
  },
  (v) => v + " nm",
);
B.button("stamp", stamp);
B.button("rotate", () => turn((analyzer + 45) % 180));
B.button("undo", () => {
  pieces.pop();
  mask();
  draw();
});
B.button("bare", () => {
  pieces = [];
  mask();
  draw();
});
B.bind(draw, reset, "polar-parlor", {
  down(x, y) {
    if (x >= X && x <= X + W && y >= Y && y <= Y + H) {
      cross = [x - X, y - Y];
      stamp();
    } else if (Math.hypot(x - 824, y - 251) < 135) {
      drag = true;
      ring(x, y);
    }
  },
  move(x, y) {
    if (drag) ring(x, y);
  },
  up() {
    drag = false;
  },
  key(k) {
    if (k === " ") {
      stamp();
      return true;
    }
    const d = {
      ArrowLeft: [-14, 0],
      ArrowRight: [14, 0],
      ArrowUp: [0, -14],
      ArrowDown: [0, 14],
    }[k];
    if (d) {
      cross = [clamp(cross[0] + d[0], 0, W), clamp(cross[1] + d[1], 0, H)];
      return true;
    }
  },
});
