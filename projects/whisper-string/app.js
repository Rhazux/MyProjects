const { el, g, rect, path, dot, label, circle, clamp, reading } = B;
let pick,
  depth,
  direction,
  node,
  pitch,
  last,
  time,
  drag,
  audio,
  sounding,
  ctx,
  source;
function wood() {
  B.board("#503d33", "#242b2c");
  for (let i = 0; i < 22; i++) {
    const a = [];
    for (let x = 0; x <= 1000; x += 16)
      a.push([
        x,
        19 +
          i * 26 +
          3 * Math.sin(x / 84 + i * 1.3) +
          1.2 * Math.sin(x / 27 + i),
      ]);
    path(a, null, "#d4ab7514", 1);
  }
  rect(35, 81, 930, 277, "#a67e48");
  rect(46, 91, 908, 256, "#654b36");
  for (let i = 0; i < 5; i++) {
    circle(499, 222, 140 + i * 5, 85 + i * 3, null, "#ac895a", 1);
  }
  circle(499, 222, 127, 76, "#322f2c");
  circle(499, 222, 105, 63, null, "#69513a", 2);
  label("MONOCHORD / RESONANCE STUDY", 40, 50, "#e7d4a9", 19);
}
function choose() {
  last = { m: Model.modes(pick, depth * direction, node), pitch, node, pick };
}
function draw() {
  wood();
  const y = 222,
    l = 83,
    w = 833;
  for (let i = 0; i <= 12; i++) {
    const x = l + (w * i) / 12;
    path(
      [
        [x, 295],
        [x, 303 + (i % 3 === 0 ? 8 : 0)],
      ],
      null,
      "#dbc58e",
      2,
    );
  }
  const pts = [];
  for (let i = 0; i <= 180; i++) {
    const x = i / 180;
    const amplitude = drag
      ? depth * direction * (x < pick ? x / pick : (1 - x) / (1 - pick))
      : sounding
        ? Model.displace(x, time, last.m)
        : 0;
    pts.push([l + x * w, y + amplitude * 65]);
  }
  path(
    [
      [l, y],
      [l + w, y],
    ],
    null,
    "#c7ac814a",
    1,
  );
  path(pts, null, "#f1deb2", 3.5);
  for (let x of [l, l + w]) {
    rect(x - 7, 180, 14, 90, "#bea26a");
    dot(x, y, 7, "#65503d", "#f0dfa9", 2);
  }
  if (node) {
    const x = l + w / node;
    path(
      [
        [x - 12, 112],
        [x + 12, 112],
        [x + 6, 203],
        [x, 218],
        [x - 6, 203],
      ],
      "#d29370",
      "#f5d5a5",
      2,
    );
    label("1/" + node, x, 139, "#503f39", 14, "center");
  }
  const px = l + w * pick;
  path(
    [
      [px - 9, 309],
      [px + 9, 309],
      [px, 296],
    ],
    "#e6b46f",
  );
  label("PICK", px, 331, "#e6ce9b", 13, "center");
  rect(34, 380, 932, 174, "#24383a");
  label("RETAINED PARTIALS", 57, 409, "#ddcba6", 15);
  const max = Math.max(0.2, ...last.m.map(Math.abs));
  last.m.forEach((v, i) => {
    const x = 67 + i * 49,
      h = (67 * Math.abs(v)) / max;
    rect(x, 497 - h, 26, Math.max(1, h), v < 0 ? "#c78664" : "#91bda3");
    label(String(i + 1), x + 13, 525, "#c5c6ac", 13, "center");
  });
  reading(
    (sounding ? "Ringing" : "Ready") +
      " · " +
      (node ? "touch 1/" + node : "open string") +
      " · pick " +
      Math.round(100 * pick) +
      "% · " +
      pitch * (node || 1) +
      " Hz lowest allowed mode",
  );
}
function stopTone() {
  if (source) {
    try {
      source.stop();
    } catch {}
    source = null;
  }
}
function hear() {
  stopTone();
  if (!audio || !ctx) return;
  const data = Model.samples(last.m, last.pitch);
  const buffer = ctx.createBuffer(1, data.length, 22050);
  buffer.copyToChannel(data, 0);
  source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
}
function pluck() {
  drag = false;
  choose();
  time = 0;
  sounding = true;
  hear();
  B.play(
    3.1,
    (dt, t) => {
      time = t;
    },
    draw,
    () => {
      sounding = false;
    },
  );
  draw();
}
function reset() {
  stopTone();
  pick = 0.28;
  depth = 0.65;
  direction = 1;
  node = 0;
  pitch = 110;
  time = 0;
  drag = false;
  sounding = false;
  audio = false;
  choose();
  el("audio").textContent = "Enable sound";
  el("node").value = 0;
  B.set("position", 28, (v) => v + "%");
  B.set("pull", 65, (v) => v + "%");
  B.set("pitch", 110, (v) => v + " Hz");
}
function adjust() {
  B.stop();
  stopTone();
  sounding = false;
  choose();
  draw();
}
B.range(
  "position",
  (v) => {
    pick = v / 100;
    adjust();
  },
  (v) => v + "%",
);
B.range(
  "pull",
  (v) => {
    depth = v / 100;
    adjust();
  },
  (v) => v + "%",
);
B.range(
  "pitch",
  (v) => {
    pitch = v;
    adjust();
  },
  (v) => v + " Hz",
);
el("node").onchange = () => {
  node = +el("node").value;
  adjust();
};
B.button("pluck", pluck);
B.button("audio", async () => {
  if (!ctx) ctx = new AudioContext();
  await ctx.resume();
  audio = !audio;
  el("audio").textContent = audio ? "Mute sound" : "Enable sound";
  if (!audio) stopTone();
  else pluck();
});
B.button("wav", () => {
  const notes = Model.samples(last.m, last.pitch);
  Studio.download("whisper-string-note.wav", Model.wav(notes), "audio/wav");
});
B.bind(draw, reset, "whisper-string", {
  down(x, y) {
    if (x < 84 || x > 916 || Math.abs(y - 222) > 104) return;
    B.stop();
    drag = true;
    sounding = false;
    pick = clamp((x - 83) / 833, 0.05, 0.95);
    direction = y < 222 ? -1 : 1;
    depth = clamp(Math.abs(y - 222) / 65, 0, 1);
    B.set("position", Math.round(pick * 100), (v) => v + "%");
    B.set("pull", Math.round(depth * 100), (v) => v + "%");
  },
  move(x, y) {
    if (drag) {
      direction = y < 222 ? -1 : 1;
      depth = clamp(Math.abs(y - 222) / 65, 0, 1);
      B.set("pull", Math.round(depth * 100), (v) => v + "%");
    }
  },
  up() {
    if (drag) pluck();
  },
  key(k) {
    if (k === " ") {
      pluck();
      return true;
    }
    if (k === "ArrowLeft" || k === "ArrowRight") {
      el("position").value = clamp(
        Math.round(pick * 100) + (k === "ArrowLeft" ? -1 : 1),
        5,
        95,
      );
      el("position").dispatchEvent(new Event("input"));
      return true;
    }
  },
});
