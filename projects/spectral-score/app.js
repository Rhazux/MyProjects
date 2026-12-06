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
  const x0 = 78,
    y0 = 68,
    cw = 28,
    ch = 16,
    engine = Plate.player(),
    colors = ["#f6ae67", "#ed8b88", "#c18cc1", "#8ebaca", "#7ccdb9"];
  let score,
    last,
    head = -1,
    playing = false;
  function stop() {
    engine.stop();
    playing = false;
    head = -1;
    draw();
  }
  function draw() {
    Plate.frame(
      "#142a36",
      "FREQUENCY PAPER",
      playing ? "READING" : "SCAN READY",
      "#def0d9",
    );
    rect(x0 - 10, y0 - 10, 692, 309, "#203b49");
    for (let x = 0; x < Model.cols; x++)
      for (let y = 0; y < Model.rows; y++) {
        const v = score[x][y];
        rect(
          x0 + cw * x,
          y0 + ch * y,
          cw - 2,
          ch - 2,
          v ? colors[Math.floor(y / 4)] : x % 4 ? "#2d4855" : "#365361",
        );
        if (v) {
          rect(x0 + cw * x + 2, y0 + ch * y + 3, (cw - 6) * v, 2, "#fcebb4");
          if (v < 1)
            rect(x0 + cw * x, y0 + ch * y, cw - 2, ch - 2, "#16313a66");
        }
      }
    for (let y of [0, 5, 11, 17])
      label(
        Math.round(Model.freq(y)),
        62,
        y0 + y * ch + 12,
        "#bcdbcf",
        12,
        "right",
      );
    for (let x = 0; x < 24; x += 4)
      label(
        (x + 1).toString().padStart(2, "0"),
        x0 + x * cw,
        382,
        "#bdd8cc",
        12,
      );
    rect(78, 400, 669, 47, "#203b49");
    for (let x = 0; x < 24; x++) {
      const a = score[x].reduce((s, v) => s + v, 0);
      rect(
        x0 + x * cw + 2,
        435 - Math.min(27, a * 4),
        22,
        Math.max(2, Math.min(27, a * 4)),
        "#9cc8b6",
      );
    }
    if (head >= 0) {
      const hx = x0 + head * 24 * cw;
      line(hx, y0 - 12, hx, 446, "#fff2c4", 3);
      poly(
        [
          [hx - 6, 50],
          [hx + 6, 50],
          [hx, 60],
        ],
        "#fff2c4",
      );
    }
    label("BAND ENERGY", 78, 471, "#9abcd0", 12);
    label(
      ((24 * +by("tempo").value) / 1000).toFixed(2) + " s",
      745,
      471,
      "#d4e5cf",
      13,
      "right",
    );
    by("tempoOut").value = by("tempo").value + " ms";
  }
  function cell(x, y) {
    return [
      clamp(Math.floor((x - x0) / cw), 0, 23),
      clamp(Math.floor((y - y0) / ch), 0, 17),
    ];
  }
  function fill(a, b, level) {
    Model.paint(score, a, b, level);
  }
  function reset() {
    engine.stop();
    score = Model.empty();
    playing = false;
    head = -1;
    last = null;
    by("tempo").value = 130;
    by("level").value = "1";
    by("tone").value = "sine";
    for (let x = 0; x < 24; x++) {
      const y = 9 + Math.round(4 * Math.sin(x * 0.48));
      fill([x, y], [x, y], 1);
      if (x % 6 < 4) fill([x, y - 5], [x, y - 5], 0.5);
      if (x % 8 < 3) fill([x, 16], [x, 16], 0.6);
    }
    draw();
    announce("Example ribbons loaded.");
  }
  Plate.pencil(
    {
      start(x, y) {
        if (x < x0 || x > x0 + 24 * cw || y < y0 || y > y0 + 18 * ch) return;
        stop();
        last = cell(x, y);
        fill(last, last, +by("level").value);
      },
      move(x, y) {
        if (last) {
          let next = cell(x, y);
          fill(last, next, +by("level").value);
          last = next;
        }
      },
      end() {
        last = null;
      },
    },
    draw,
  );
  action("rise", () => {
    stop();
    fill([0, 17], [23, 1], +by("level").value);
    draw();
  });
  action("clear", () => {
    stop();
    score = Model.empty();
    draw();
    announce("Blank frequency paper.");
  });
  input("tempo", stop);
  input("tone", stop);
  function sound() {
    return Model.samples(score, +by("tempo").value, by("tone").value);
  }
  action("play", () => {
    if (!score.some((c) => c.some(Boolean))) {
      announce("Paint a band first.");
      return;
    }
    playing = true;
    head = 0;
    draw();
    engine.play(
      sound(),
      16000,
      (t) => {
        head = t;
        draw();
      },
      () => {
        playing = false;
        head = -1;
        draw();
        announce("Score complete.");
      },
    );
  });
  action("stop", stop);
  action("save", () => {
    if (!score.some((c) => c.some(Boolean))) {
      announce("Paint a band before saving.");
      return;
    }
    Studio.download("spectral-score.wav", Plate.wav(sound()), "audio/wav");
  });
  action("reset", reset);
  reset();
})();
