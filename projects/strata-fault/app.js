const { g, el, path, rect, dot, label, gradient, seed, reading } = Nature;
let t, bore, sample, hold;
function draw() {
  rect(0, 0, 1000, 600, "#eae0cb");
  rect(24, 56, 740, 472, gradient(56, 240, "#c0d3ca", "#ecdec0"));
  g.save();
  g.beginPath();
  g.rect(24, 56, 740, 472);
  g.clip();
  for (let side = 0; side < 2; side++) {
    g.save();
    g.beginPath();
    const edge = side ? 1000 : -100;
    g.moveTo(edge, 0);
    g.lineTo(Model.face(0), 0);
    g.lineTo(Model.face(600), 600);
    g.lineTo(edge, 600);
    g.closePath();
    g.clip();
    const off = side ? t : 0;
    Model.colors.forEach((c, i) => {
      const a = [],
        z = [];
      for (let x = 0; x <= 800; x += 8) {
        a.push([x, Model.contact(x, i, off)]);
        z.push([x, Model.contact(x, i + 1, off)]);
      }
      path([...a, ...z.reverse()], c);
      path(a, null, "#513a3190", 1.3);
      for (let j = 0; j < 90; j++) {
        const x = seed(i * 97 + j) * 790;
        const y =
          Model.contact(x, i, off) +
          seed(j + 577) * (Model.bounds[i + 1] - Model.bounds[i]);
        path(
          [
            [x, y],
            [x + 2 + seed(j + 77) * 9, y - 0.5],
          ],
          null,
          "#4937253a",
          1.5,
        );
      }
    });
    g.restore();
  }
  path(
    [
      [Model.face(64), 64],
      [Model.face(525), 525],
    ],
    null,
    "#3e2e2f",
    4,
  );
  g.setLineDash([6, 7]);
  path(
    [
      [bore, 73],
      [bore, 515],
    ],
    null,
    "#fff4d8",
    3,
  );
  g.setLineDash([]);
  for (const y of [195, 320]) {
    const x = Model.face(y);
    path(
      [
        [x - 17, y + 15],
        [x - 24, y - 6],
        [x - 32, y + 4],
      ],
      null,
      "#fff1c8",
      3,
    );
    path(
      [
        [x + 19, y - 14],
        [x + 26, y + 7],
        [x + 33, y - 4],
      ],
      null,
      "#fff1c8",
      3,
    );
  }
  g.restore();
  label("WEST BLOCK", 39, 91, "#363d37");
  label("EAST BLOCK", 612, 91, "#363d37");
  label("FIELD SECTION   /   DIP-SLIP", 25, 37, "#473d32", 19);
  label("RETAINED CORE", 794, 91, "#473d32", 18);
  rect(803, 112, 140, 379, "#cbbda3");
  sample.forEach((n, i) =>
    rect(808, 112 + i * 2, 76, 2.1, Model.colors[n] || "#e7dcc8"),
  );
  for (let i = 0; i <= 5; i++) {
    const y = 116 + i * 73;
    path(
      [
        [888, y],
        [896, y],
      ],
      null,
      "#554736",
      1,
    );
    label(String(i * 20), 900, y + 5, "#554736", 14);
  }
  label("BORE  " + el("bore").value, 28, 563, "#483b2d", 19);
  label("Relative throw " + (t > 0 ? "+" : "") + t, 472, 563, "#483b2d", 19);
  label("depth index", 804, 518, "#5c4d3e", 13);
  reading(
    "East block " +
      (t === 0
        ? "aligned"
        : Math.abs(t) + " units " + (t > 0 ? "down" : "up")) +
      " · live bore " +
      bore +
      " · core from bore " +
      hold,
  );
}
function setThrow(n) {
  t = Nature.clamp(Math.round(n), -90, 90);
  el("throw").value = t;
  el("throwOut").value = t;
  draw();
}
function reset() {
  t = 35;
  bore = 620;
  hold = bore;
  sample = Model.core(bore, t);
  el("throw").value = t;
  el("throwOut").value = t;
  el("bore").value = bore;
  el("boreOut").value = bore;
}
let drag;
Nature.range("throw", setThrow);
Nature.range("bore", (n) => {
  bore = n;
  draw();
});
el("sample").onclick = () => {
  hold = bore;
  sample = Model.core(bore, t);
  draw();
  Studio.status("Retained core taken at the current fault position.");
};
el("match").onclick = () => setThrow(0);
Nature.bind(draw, reset, "strata-fault", {
  down(x, y) {
    drag =
      x >= 24 && x < 765 ? { y, t, sign: x >= Model.face(y) ? 1 : -1 } : null;
  },
  move(x, y) {
    if (drag) setThrow(drag.t + (y - drag.y) * drag.sign);
  },
  up() {
    drag = null;
  },
  key(k) {
    if (k === "ArrowUp" || k === "ArrowDown") {
      setThrow(t + (k === "ArrowUp" ? -5 : 5));
      return true;
    }
  },
});
