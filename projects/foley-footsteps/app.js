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
  const types = ["shoe", "latch", "bell"],
    col = ["#e9ad83", "#79bfbe", "#d8ca6c"];
  let cues,
    t,
    pick,
    run = false,
    frame = 0,
    generation = 0,
    clock = null,
    flash = -1,
    flashAt = 0,
    audio = null,
    sources = new Set();
  function prepare() {
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
    } catch {}
  }
  function playHit(type) {
    if (!audio || audio.state !== "running") return;
    const rate = 16000,
      n = Math.ceil(Model.span[type] * rate),
      b = audio.createBuffer(1, n, rate),
      out = b.getChannelData(0);
    for (let i = 0; i < n; i++) out[i] = Model.sample(type, i / rate) * 0.62;
    const s = audio.createBufferSource();
    s.buffer = b;
    s.connect(audio.destination);
    s.onended = () => {
      sources.delete(s);
      s.disconnect();
    };
    sources.add(s);
    s.start();
  }
  function stop() {
    generation++;
    cancelAnimationFrame(frame);
    run = false;
    clock = null;
    for (const s of sources) {
      try {
        s.stop();
      } catch {}
    }
    sources.clear();
  }
  function draw() {
    Plate.frame(
      "#20262f",
      "PLATFORM AT DUSK",
      t.toFixed(2) + " / 6.00 s",
      "#efe5c8",
    );
    rect(33, 56, 734, 255, "#28384a");
    const sky = ctx.createLinearGradient(0, 58, 0, 312);
    sky.addColorStop(0, "#29394d");
    sky.addColorStop(1, "#987968");
    rect(33, 56, 734, 255, sky);
    circle(139, 109, 29, "#efe0a0");
    for (let i = 0; i < 44; i++)
      circle(40 + ((i * 137) % 708), 68 + ((i * 37) % 85), 1, "#dbd9bc");
    for (let i = 0; i < 17; i++) {
      const x = 35 + i * 45,
        y = 150 + ((i * 29) % 40);
      rect(x, y, 39, 100, "#4c565d");
      for (let j = 0; j < 3; j++)
        if ((i + j) % 3 !== 0) rect(x + 5 + j * 11, y + 9, 4, 7, "#c3ab84");
    }
    rect(33, 242, 734, 49, "#877b69");
    rect(33, 275, 734, 9, "#d4b995");
    rect(33, 284, 734, 27, "#4b5051");
    for (let i = 0; i < 25; i++)
      line(34 + i * 29, 296, 51 + i * 29, 308, "#807b6b", 3);
    for (const x of [70, 261, 477]) {
      line(x, 255, x, 109, "#38434a", 5);
      line(x - 16, 110, x + 17, 110, "#38434a", 3);
      poly(
        [
          [x - 12, 112],
          [x - 8, 130],
          [x + 8, 130],
          [x + 12, 112],
        ],
        "#ffe6ac",
        "#576264",
        2,
      );
    }
    rect(600, 150, 108, 119, "#41535b");
    rect(617, 165, 51, 103, "#ad7157");
    rect(624, 172, 37, 42, "#a4b8af");
    circle(657, 225, 2.4, "#e7d09c");
    rect(616, 140, 66, 8, "#d1ac79");
    const x = 90 + clamp(t / 5.15, 0, 1) * 543,
      step = t < 5.15 ? Math.sin(t * 8) : 0,
      y = 239 - Math.abs(step) * 3;
    line(x, y - 6, x - 8 * step, y + 23, "#263944", 6);
    line(x, y - 6, x + 10 * step, y + 23, "#39464c", 6);
    poly(
      [
        [x - 9, y - 30],
        [x + 7, y - 31],
        [x + 10, y - 4],
        [x - 11, y - 4],
      ],
      "#b97d58",
      "#3b4146",
      1.3,
    );
    circle(x, y - 41, 9, "#d8ad85");
    rect(x - 13, y - 48, 25, 3, "#394950");
    rect(x - 8, y - 57, 16, 10, "#546165");
    line(x + 4, y - 24, x + 11 + step * 4, y - 8, "#c9996e", 4);
    rect(x + 8 + step * 4, y - 9, 15, 12, "#986645");
    const names = ["SHOE", "LATCH", "BELL"];
    types.forEach((v, i) => {
      const y = 352 + i * 31;
      label(names[i], 36, y + 5, col[i], 13);
      rect(112, y - 8, 628, 16, "#38414b");
      for (let j = 0; j <= 6; j++)
        line(112 + j * 104.5, y - 7, 112 + j * 104.5, y + 7, "#68716f", 1);
      cues.forEach((c, j) => {
        if (c.type === v) {
          let x = 112 + (c.time / 6) * 627;
          poly(
            [
              [x, y - 8],
              [x + 5, y],
              [x, y + 8],
              [x - 5, y],
            ],
            col[i],
            j === pick ? "#fff1c8" : null,
            2,
          );
        }
      });
    });
    const px = 112 + (t / 6) * 627;
    line(px, 335, px, 425, "#f7dd99", 2);
    label(cues.length + " CUES", 35, 466, "#d7cdb5", 13);
    const recent = flash >= 0 && performance.now() - flashAt < 400;
    label(
      recent
        ? names[flash] + " HIT"
        : pick >= 0
          ? cues[pick].type.toUpperCase() +
            "  " +
            cues[pick].time.toFixed(2) +
            " s"
          : "EMPTY TRACK",
      749,
      466,
      recent ? col[flash] : "#d2c7af",
      14,
      "right",
    );
    by("time").value = Math.round(t * 100);
    by("timeOut").value = t.toFixed(2) + " s";
  }
  function hit(type) {
    prepare();
    if (clock) t = Math.min(6, clock());
    const next = Model.add(cues, type, t);
    if (next === cues) {
      announce("The reel holds 48 cues.");
      return;
    }
    cues = next;
    pick = cues.length - 1;
    playHit(type);
    flash = types.indexOf(type);
    flashAt = performance.now();
    draw();
    announce(type + " cue at " + t.toFixed(2) + " seconds.");
  }
  async function start() {
    stop();
    prepare();
    const key = generation;
    if (t >= 5.99) t = 0;
    const startAt = t;
    try {
      if (audio && audio.state !== "running") await audio.resume();
    } catch {}
    if (key !== generation) return;
    const zero = performance.now();
    clock = () => startAt + (performance.now() - zero) / 1000;
    if (audio && audio.state === "running") {
      const samples = Model.render(cues),
        buffer = audio.createBuffer(1, samples.length, 16000);
      buffer.copyToChannel(samples, 0);
      const mixed = audio.createBufferSource();
      mixed.buffer = buffer;
      mixed.connect(audio.destination);
      sources.add(mixed);
      mixed.onended = () => {
        sources.delete(mixed);
        mixed.disconnect();
      };
      const origin = audio.currentTime;
      mixed.start(origin, startAt);
      clock = () => startAt + audio.currentTime - origin;
    }
    run = true;
    Studio.showScene(surface);
    function tick(now) {
      if (!run || key !== generation) return;
      const before = t;
      t = Math.min(6, clock());
      for (const c of cues)
        if (c.time >= before && c.time <= t && t - c.time < 0.4) {
          flash = types.indexOf(c.type);
          flashAt = now - (t - c.time) * 1000;
        }
      draw();
      if (t < 6) frame = requestAnimationFrame(tick);
      else {
        run = false;
        clock = null;
        announce("End of reel.");
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function reset() {
    stop();
    t = 0;
    cues = [0.48, 1.25, 2.03, 2.81, 3.6, 4.38].map((time) => ({
      type: "shoe",
      time,
    }));
    cues.push({ type: "latch", time: 5.15 }, { type: "bell", time: 5.55 });
    pick = -1;
    flash = -1;
    draw();
    announce("Example station score loaded.");
  }
  types.forEach((v) => action(v, () => hit(v)));
  Arts.key((k) => {
    if (["1", "2", "3"].includes(k)) {
      hit(types[+k - 1]);
      return true;
    }
    return false;
  });
  action("run", start);
  action("stop", () => {
    stop();
    draw();
  });
  input("time", () => {
    stop();
    flash = -1;
    t = +by("time").value / 100;
    draw();
  });
  action("select", () => {
    if (cues.length) pick = (pick + 1) % cues.length;
    draw();
  });
  for (const [id, d] of [
    ["early", -0.1],
    ["late", 0.1],
  ])
    action(id, () => {
      if (pick >= 0) {
        stop();
        cues[pick].time = clamp(cues[pick].time + d, 0, 5.96);
        flash = -1;
        draw();
      }
    });
  action("drop", () => {
    if (pick >= 0) {
      stop();
      cues.splice(pick, 1);
      pick = Math.min(pick, cues.length - 1);
    }
    draw();
  });
  action("clear", () => {
    stop();
    cues = [];
    pick = -1;
    t = 0;
    flash = -1;
    draw();
    announce("The reel is silent.");
  });
  action("save", () => {
    if (!cues.length) {
      announce("Add a cue before saving.");
      return;
    }
    Studio.download(
      "platform-foley.wav",
      Plate.wav(Model.render(cues)),
      "audio/wav",
    );
  });
  action("reset", reset);
  reset();
})();
