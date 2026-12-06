"use strict";
(() => {
  const {
    by,
    surface,
    ctx,
    rect,
    line,
    poly,
    circle,
    label,
    action,
    announce,
    clamp,
  } = Arts;
  const paper = "#eee1b9",
    mint = "#a9dac2",
    gold = "#e3b576";
  let extent,
    mask,
    tape,
    playing = false,
    frame = 0,
    highlight = -1,
    anchor = null,
    delta = 0;
  let audio = null,
    oscillators = [],
    sound = false,
    lastVoice = "";
  function quiet() {
    for (const o of oscillators) {
      try {
        o.stop();
      } catch {}
    }
    oscillators = [];
    lastVoice = "";
  }
  function voice(s) {
    if (!sound || !audio) return;
    const notes = Bellows.notes(s),
      key = notes.join();
    if (key === lastVoice) return;
    quiet();
    lastVoice = key;
    for (const n of notes) {
      const o = audio.createOscillator(),
        g = audio.createGain();
      o.type = "triangle";
      o.frequency.value = 440 * 2 ** ((n - 69) / 12);
      g.gain.value = 0.045 / Math.max(1, notes.length);
      o.connect(g);
      g.connect(audio.destination);
      o.start();
      oscillators.push(o);
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    playing = false;
    highlight = -1;
    quiet();
    by("play").textContent = "Replay phrase";
  }
  function reset() {
    stop();
    anchor = null;
    extent = 0.48;
    mask = 5;
    tape = [
      Bellows.stroke(0.2, 0.77, 5, 670),
      Bellows.stroke(0.77, 0.48, 6, 460),
    ];
    delta = 0;
    draw();
    announce("Two example strokes on the roll. Pull or push to add yours.");
  }
  function plate(x, right) {
    const y = 123,
      w = 100,
      h = 177;
    poly(
      [
        [x + 19, y],
        [x + w - 15, y],
        [x + w, y + 26],
        [x + w, y + h - 22],
        [x + w - 19, y + h],
        [x + 17, y + h],
        [x, y + h - 26],
        [x, y + 25],
      ],
      "#224d43",
      gold,
      4,
    );
    for (let i = 0; i < 5; i++) {
      const xx = x + 15 + i * 16;
      line(xx, y + 16, xx, y + h - 16, "#356256", 1);
    }
    for (const dy of [22, 155])
      for (const dx of [19, 81]) {
        circle(x + dx, y + dy, 4, gold);
        line(x + dx - 2, y + dy + 1, x + dx + 2, y + dy - 1, "#685a46", 1);
      }
    if (right) {
      for (let i = 0; i < 4; i++) {
        const cx = x + 33 + (i % 2) * 37,
          cy = y + 61 + Math.floor(i / 2) * 45;
        circle(cx, cy, 13, "#102d2b", gold, 2);
        circle(cx, cy, 8, mask & (1 << i) ? paper : "#517160");
        label(
          String(i + 1),
          cx,
          cy + 4,
          mask & (1 << i) ? "#24463e" : paper,
          10,
          "center",
        );
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        line(
          x + 49 + Math.cos(a) * 12,
          y + 88 + Math.sin(a) * 12,
          x + 49 + Math.cos(a) * 33,
          y + 88 + Math.sin(a) * 48,
          gold,
          2,
        );
      }
      circle(x + 49, y + 88, 13, "#486b52", gold, 2);
    }
  }
  function draw() {
    rect(0, 0, 800, 490, "#143834");
    for (let y = 0; y < 490; y += 12) line(0, y, 800, y, "#193d36");
    label("BELLOWS EXTENSION", 35, 42, mint);
    label(Math.round(extent * 100) + "%", 765, 42, paper, 22, "right");
    const w = 126 + extent * 290,
      left = 400 - w / 2,
      right = 400 + w / 2;
    ctx.fillStyle = "#0d2928";
    ctx.beginPath();
    ctx.ellipse(400, 309, Math.min(337, w / 2 + 110), 20, 0, 0, 7);
    ctx.fill();
    for (let i = 0; i < 18; i++) {
      const x = left + (i * w) / 18,
        d = w / 18;
      poly(
        [
          [x, 148],
          [x + d * 0.5, 134],
          [x + d * 0.5, 291],
          [x, 279],
        ],
        i % 2 ? "#a1503d" : "#b76049",
      );
      poly(
        [
          [x + d * 0.5, 134],
          [x + d, 148],
          [x + d, 279],
          [x + d * 0.5, 291],
        ],
        "#793a32",
      );
      line(x, 162, x + d * 0.5, 148, paper, 2);
      line(x + d * 0.5, 148, x + d, 161, "#d59673", 2);
      line(x, 268, x + d * 0.5, 280, paper, 2);
    }
    plate(left - 96, false);
    plate(right - 4, true);
    for (let i = 0; i < 4; i++) {
      const xx = 314 + i * 48,
        h = mask & (1 << i) ? 10 + Math.abs(delta) * 22 : 5;
      rect(xx, 83 - h, 31, h, mask & (1 << i) ? gold : "#376157");
    }
    label(
      delta > 0 ? "PULL · OPENING" : delta < 0 ? "PUSH · CLOSING" : "READY",
      400,
      340,
      paper,
      13,
      "center",
    );
    rect(24, 363, 752, 105, "#ecdfba");
    label("PHRASE ROLL", 40, 385, "#375042");
    for (let i = 0; i < 16; i++) {
      const x = 40 + i * 45;
      line(x, 397, x, 454, "#cabc9d");
      const s = tape[i];
      if (!s) continue;
      if (i === highlight) rect(x + 1, 396, 42, 59, "#ffd081");
      const open = s.to > s.from;
      poly(
        [
          [x + 6, open ? 435 : 414],
          [x + 33, open ? 405 : 442],
          [x + 33, open ? 434 : 417],
        ],
        open ? "#2c7260" : "#b65437",
      );
      Bellows.keys(s.mask).forEach((n) =>
        circle(x + 7 + n * 7, 449, 2.1, "#3d4739"),
      );
    }
    Bellows.keys(15).forEach((i) =>
      by("reed" + i).setAttribute(
        "aria-pressed",
        String(Boolean(mask & (1 << i))),
      ),
    );
  }
  function finish(from, ms) {
    const s = Bellows.stroke(from, extent, mask, ms);
    tape = Bellows.append(tape, s);
    quiet();
    delta = 0;
    draw();
    if (s)
      announce(
        tape.length +
          (tape.length === 1 ? " stroke" : " strokes") +
          " on the roll.",
      );
  }
  function measured(dir) {
    stop();
    const from = extent;
    const s = Bellows.stroke(from, clamp(from + dir * 0.28, 0, 1), mask, 380);
    if (!s) {
      announce("Bellows at the end of their travel. Reverse direction.");
      return;
    }
    const tick = Studio.frameClock(s.ms);
    delta = dir;
    voice(s);
    Studio.showScene(surface);
    function render(stamp) {
      const t = tick(stamp);
      extent = s.from + (s.to - s.from) * t;
      draw();
      if (t < 1) frame = requestAnimationFrame(render);
      else finish(from, s.ms);
    }
    frame = requestAnimationFrame(render);
  }
  function commitSegment(now) {
    if (!anchor) return;
    const s = Bellows.stroke(anchor.segment, extent, mask, now - anchor.time);
    tape = Bellows.append(tape, s);
    anchor.segment = extent;
    anchor.time = now;
  }
  Arts.gesture(
    (x) => {
      stop();
      anchor = {
        x,
        from: extent,
        segment: extent,
        time: performance.now(),
        direction: 0,
      };
    },
    (x) => {
      if (!anchor) return;
      const next = clamp(anchor.from + (x - anchor.x) / 370, 0, 1);
      if (next === extent) return;
      const direction = Math.sign(next - extent);
      if (anchor.direction && direction !== anchor.direction)
        commitSegment(performance.now());
      anchor.direction = direction;
      delta = direction;
      voice({ from: extent, to: next, mask });
      extent = next;
      draw();
    },
    () => {
      if (!anchor) return;
      commitSegment(performance.now());
      anchor = null;
      quiet();
      delta = 0;
      draw();
      announce(
        tape.length +
          (tape.length === 1 ? " stroke" : " strokes") +
          " on the roll.",
      );
    },
  );
  function toggle(i) {
    if (playing) stop();
    if (anchor) commitSegment(performance.now());
    mask ^= 1 << i;
    if (anchor && delta) voice({ from: 0, to: delta, mask });
    draw();
  }
  for (let i = 0; i < 4; i++) action("reed" + i, () => toggle(i));
  action("sound", () => {
    try {
      audio ??= new AudioContext();
      audio.resume();
      sound = !sound;
      if (!sound) quiet();
      by("sound").textContent = sound ? "Mute sound" : "Enable sound";
      by("sound").setAttribute("aria-pressed", String(sound));
    } catch {
      announce(
        "Audio unavailable in this browser. The phrase roll still plays visually.",
      );
    }
  });
  action("pull", () => measured(1));
  action("push", () => measured(-1));
  action("clear", () => {
    stop();
    tape = [];
    delta = 0;
    draw();
    announce("Phrase roll cleared.");
  });
  action("play", () => {
    if (playing) {
      stop();
      delta = 0;
      draw();
      return;
    }
    stop();
    if (!tape.length) {
      announce("Record a stroke first.");
      return;
    }
    Studio.showScene(surface);
    playing = true;
    by("play").textContent = "Stop replay";
    function next(i) {
      if (i >= tape.length) {
        stop();
        delta = 0;
        draw();
        announce("Phrase complete.");
        return;
      }
      const s = tape[i],
        tick = Studio.frameClock(s.ms);
      mask = s.mask;
      delta = Math.sign(s.to - s.from);
      highlight = i;
      voice(s);
      function render(now) {
        const t = tick(now);
        extent = s.from + (s.to - s.from) * t;
        draw();
        if (t < 1) frame = requestAnimationFrame(render);
        else next(i + 1);
      }
      frame = requestAnimationFrame(render);
    }
    next(0);
  });
  Arts.key((k) => {
    if ("1234".includes(k) && k.length === 1) {
      toggle(+k - 1);
      return true;
    }
    if (k === "ArrowLeft" || k === "ArrowRight") {
      measured(k === "ArrowLeft" ? -1 : 1);
      return true;
    }
  });
  action("saveAudio", () => {
    if (!tape.length) {
      announce("Record a stroke before saving a phrase.");
      return;
    }
    Studio.download(
      "concertina-phrase.wav",
      Bellows.phraseWav(tape),
      "audio/wav",
    );
    announce(
      "Phrase saved with the recorded fingering, rests and stroke lengths.",
    );
  });
  action("save", () => Arts.save("concertina-phrase"));
  action("reset", reset);
  reset();
})();
