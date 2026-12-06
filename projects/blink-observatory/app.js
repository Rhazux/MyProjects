const { g, el, path, rect, dot, label, gradient, seed, reading } = Nature;
let k, trial, date, points, checked;
const left = 372,
  right = 951,
  xd = (t) => left + ((right - left) * t) / 16,
  xf = (f) => left + (right - left) * f,
  yy = (v, top) => top + 136 - v * 127;
function panel(top, title) {
  rect(left - 18, top - 39, right - left + 34, 200, "#12243b");
  label(title, left, top - 12, "#c4d5e0", 17);
  for (let i = 0; i < 5; i++) {
    const y = yy(i / 4, top);
    path(
      [
        [left, y],
        [right, y],
      ],
      null,
      "#56738a55",
      1,
    );
  }
  for (let i = 0; i <= 8; i++) {
    const x = left + ((right - left) * i) / 8;
    path(
      [
        [x, top],
        [x, top + 140],
      ],
      null,
      "#50637955",
      1,
    );
  }
}
function draw() {
  const star = Model.stars[k],
    color = star.color;
  rect(0, 0, 1000, 600, gradient(0, 600, "#111627", "#203852"));
  for (let i = 0; i < 125; i++) {
    const x = seed(i) * 995,
      y = seed(i + 307) * 598;
    dot(x, y, 0.5 + seed(i + 166) * 1.5, "#def2fa9e");
  }
  label("NIGHT PHOTOMETRY", 34, 43, "#c4cede", 22);
  label("STATION  N° 08", 956, 42, "#98aebd", 16, "right");
  const sx = 169,
    sy = 199,
    lum = Model.signal(date, k),
    a = g.createRadialGradient(sx, sy, 1, sx, sy, 66);
  a.addColorStop(0, color);
  a.addColorStop(0.15, color + "cb");
  a.addColorStop(1, color + "00");
  dot(sx, sy, 66, a);
  dot(sx, sy, 5 + 7 * lum, "#fff9ec");
  g.setLineDash([6, 7]);
  dot(sx, sy, 68, null, "#d1d6e04e", 1);
  g.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const z = (i * Math.PI) / 2;
    path(
      [
        [sx + Math.cos(z) * 25, sy + Math.sin(z) * 25],
        [sx + Math.cos(z) * 47, sy + Math.sin(z) * 47],
      ],
      null,
      "#cfdae2",
      1,
    );
  }
  path(
    [
      [0, 410],
      [67, 369],
      [118, 392],
      [208, 348],
      [292, 382],
      [340, 358],
      [340, 527],
      [0, 527],
    ],
    "#243847",
  );
  path(
    [
      [46, 487],
      [68, 430],
      [92, 403],
      [130, 393],
      [164, 404],
      [191, 427],
      [211, 486],
    ],
    "#8695a3",
    "#b2b6b5",
    2,
  );
  rect(45, 475, 168, 30, "#546e7d");
  path(
    [
      [104, 416],
      [161, 368],
      [176, 382],
      [124, 432],
    ],
    "#3f5269",
    "#aab6bd",
    2,
  );
  rect(49, 488, 162, 20, "#3e5164");
  label(star.name, 30, 554, color, 27, "left", true);
  label(points.length + " readings", 31, 579, "#adbcc7", 14);
  panel(110, "OBSERVATION LOG  /  DAYS");
  panel(355, "FOLDED BRIGHTNESS  /  PHASE");
  points.forEach((p) => {
    dot(xd(p.t), yy(p.v, 110), 3.7, "#b5ced3");
    dot(xf(Model.phase(p.t, trial)), yy(p.v, 355), 4.4, color);
  });
  const x = xd(date);
  path(
    [
      [x, 110],
      [x, 249],
    ],
    null,
    "#edcb77",
    2,
  );
  dot(x, yy(Model.sample(date, k).v, 110), 5, "#f7d998", "#203445", 2);
  for (let i = 0; i <= 4; i++) {
    label(String(i * 4), xd(i * 4), 280, "#a6bcc9", 14, "center");
    label((i / 4).toFixed(2), xf(i / 4), 525, "#a6bcc9", 14, "center");
  }
  label("Period  " + trial.toFixed(2) + " days", 371, 567, color, 18);
  if (checked) label(checked, 949, 567, "#f6d990", 15, "right");
  reading(
    points.length +
      " measurements · trial " +
      trial.toFixed(2) +
      " d · observation date " +
      date.toFixed(2) +
      " d",
  );
}
function sync() {
  el("target").value = String(k);
  el("period").value = Math.round(trial * 100);
  el("date").value = Math.round(date * 100);
  el("periodOut").value = trial.toFixed(2) + " d";
  el("dateOut").value = date.toFixed(2) + " d";
}
function record() {
  points = Model.add(points, date, k);
  draw();
  Studio.status("Measurement recorded on day " + date.toFixed(2) + ".");
}
function reset() {
  k = 0;
  trial = 3.1;
  date = 7.9;
  points = Model.initial(k);
  checked = "";
  sync();
}
el("target").onchange = () => {
  k = Number(el("target").value);
  points = Model.initial(k);
  checked = "";
  draw();
};
el("period").oninput = () => {
  trial = Number(el("period").value) / 100;
  checked = "";
  sync();
  draw();
};
el("date").oninput = () => {
  date = Number(el("date").value) / 100;
  sync();
  draw();
};
el("observe").onclick = record;
el("guess").onclick = () => {
  const error = Math.abs(trial - Model.stars[k].p);
  checked =
    error < 0.06
      ? "Period recovered"
      : trial < Model.stars[k].p
        ? "Try a longer cycle"
        : "Try a shorter cycle";
  draw();
  Studio.status(checked + ".");
};
Nature.bind(draw, reset, "blink-observatory", {
  down(x, y) {
    if (x >= left && x <= right && y >= 86 && y <= 267) {
      date = Math.round((320 * (x - left)) / (right - left)) / 20;
      sync();
      record();
    }
  },
  key(k) {
    if (k === " ") {
      record();
      return true;
    }
    if (k === "ArrowLeft" || k === "ArrowRight") {
      date =
        Nature.clamp(
          Math.round(date * 20) + (k === "ArrowLeft" ? -1 : 1),
          0,
          320,
        ) / 20;
      sync();
      return true;
    }
  },
});
