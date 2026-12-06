"use strict";
(() => {
  const { by, surface, ctx, rect, line, label, action, clamp, announce } = Arts;
  const w = 360,
    h = 100,
    box = [40, 44, 720, 200],
    scene = document.createElement("canvas"),
    film = document.createElement("canvas");
  scene.width = film.width = w;
  scene.height = film.height = h;
  const g = scene.getContext("2d", { willReadFrequently: true }),
    fg = film.getContext("2d");
  let pixels,
    count,
    time,
    direction,
    frame = 0,
    running = false,
    slitDrag = false;
  function sceneAt(t) {
    const b = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    const l = (x, y, xx, yy, c, width = 1) => {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(xx, yy);
      g.strokeStyle = c;
      g.lineWidth = width;
      g.stroke();
    };
    const circ = (x, y, r, c, stroke = false) => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      if (stroke) {
        g.strokeStyle = c;
        g.lineWidth = 1.5;
        g.stroke();
      } else {
        g.fillStyle = c;
        g.fill();
      }
    };
    const ell = (x, y, rx, ry, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, 7);
      g.fill();
    };
    if (by("set").value === "midway") {
      const sky = g.createLinearGradient(0, 0, 0, 100);
      sky.addColorStop(0, "#202549");
      sky.addColorStop(0.8, "#af6379");
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 36; i++)
        circ((i * 71) % 360, (i * 17) % 47, 0.65, "#fee5a8");
      circ(302, 17, 8, "#fbd297");
      for (let i = 0; i < 25; i++) {
        const tall = 5 + ((i * 17) % 14);
        b(i * 17 - 4, 63 - tall, 18, tall, "#4f4a69");
      }
      const cx = 179,
        cy = 43,
        r = 35;
      circ(cx, cy, r, "#e8ac8b", true);
      circ(cx, cy, 20, "#c98579", true);
      for (let i = 0; i < 12; i++) {
        const a = t * 0.75 + (i * Math.PI) / 6,
          x = cx + Math.cos(a) * r,
          y = cy + Math.sin(a) * r;
        l(cx, cy, x, y, "#f3c7a6", 0.65);
        b(x - 3, y + 1, 6, 4, i % 2 ? "#efb561" : "#d77784");
      }
      l(cx, cy, cx - 18, 83, "#d69e9b", 2);
      l(cx, cy, cx + 20, 83, "#d69e9b", 2);
      circ(cx, cy, 3, "#f9d79b");
      for (let n = 0; n < 10; n++) {
        const x = n * 43;
        g.fillStyle = n % 2 ? "#db8d7c" : "#e7bd77";
        g.beginPath();
        g.moveTo(x, 75);
        g.lineTo(x + 12, 63);
        g.lineTo(x + 24, 75);
        g.fill();
        b(x + 2, 75, 20, 8, "#7f5268");
      }
      b(0, 84, w, 16, "#302e49");
      b(0, 94, w, 1, "#e4b489");
      for (let i = 0; i < 9; i++) {
        const x = ((t * 62 + i * 45) % 407) - 40;
        b(x, 83, 34, 8, i % 2 ? "#d66e72" : "#edb75c");
        for (let j = 0; j < 4; j++) b(x + 3 + j * 8, 84, 5, 3, "#e8d8ae");
        circ(x + 7, 93, 2, "#b2a1a1");
        circ(x + 27, 93, 2, "#b2a1a1");
      }
    } else {
      const sea = g.createLinearGradient(0, 0, 0, 100);
      sea.addColorStop(0, "#83c6b1");
      sea.addColorStop(0.68, "#377b88");
      sea.addColorStop(1, "#22435d");
      g.fillStyle = sea;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 19; i++) {
        const x = i * 23,
          y = 7 + Math.sin(t * 0.85 + i) * 3;
        l(x, y, x + 12, y - 1, "#c0debd", 1);
      }
      for (let i = 0; i < 28; i++) {
        const x = (i * 89) % 361,
          y = 86 + (i % 12);
        const bend = Math.sin(i + t) * 3;
        l(x, 103, x + bend, y - 6, "#578f80", 2);
        l(x + bend, y - 6, x - 3 + bend, y - 12, "#80ad91", 2);
      }
      for (let i = 0; i < 14; i++) {
        const speed = i % 2 ? 28 : -20,
          x = ((440 + ((i * 63 + t * speed) % 440)) % 440) - 40,
          y = 16 + ((i * 17) % 62) + Math.sin(t * 1.6 + i) * 4,
          s = 5 + (i % 5),
          c = ["#efb975", "#f48d88", "#efcf92", "#aebada"][i % 4];
        g.save();
        g.translate(x, y);
        g.scale(speed > 0 ? 1 : -1, 1);
        ell(0, 0, s, s * 0.48, c);
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(-s * 0.65, 0);
        g.lineTo(-s * 1.6, -s * 0.55);
        g.lineTo(-s * 1.6, s * 0.55);
        g.fill();
        circ(s * 0.65, -1, 0.85, "#293e52");
        g.restore();
      }
    }
  }
  function blank() {
    pixels = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = 4 * (y * w + x);
        pixels.set([28 + (x % 12 === 0 ? 8 : 0), 35, 45, 255], i);
      }
    count = 0;
    direction = +by("dir").value;
    by("dir").disabled = false;
  }
  function sample(n) {
    for (let i = 0; i < n && count < w; i++) {
      time += 1 / +by("rate").value;
      sceneAt(time);
      const x = +by("slit").value,
        column = g.getImageData(x, 0, 1, h).data;
      Slit.expose(column, pixels, w, count, direction);
      count++;
    }
    by("dir").disabled = count > 0;
  }
  function draw() {
    sceneAt(time);
    rect(0, 0, 800, 490, "#252b3b");
    label("LIVE VIEW", 40, 29, "#d9d3be");
    label("SLIT  " + by("slit").value, 759, 29, "#d9d3be", 13, "right");
    ctx.drawImage(scene, ...box);
    const x = 40 + 2 * +by("slit").value + 1;
    line(x, 44, x, 244, "#fff8c7", 2);
    Arts.poly(
      [
        [x - 5, 43],
        [x + 5, 43],
        [x, 50],
      ],
      "#fff8c7",
    );
    fg.putImageData(new ImageData(pixels, w, h), 0, 0);
    ctx.drawImage(film, 40, 287, 720, 154);
    label("EXPOSED FILM", 40, 271, "#d9d3be");
    label(count + " / " + w + " COLUMNS", 760, 271, "#d9d3be", 13, "right");
    for (let i = 0; i < 35; i++) {
      rect(40 + i * 21, 447, 9, 3, "#76717c");
      rect(40 + i * 21, 279, 9, 3, "#76717c");
    }
    by("slitOut").value = by("slit").value + " px";
  }
  function stop() {
    running = false;
    cancelAnimationFrame(frame);
    by("run").textContent =
      count > 0 && count < w ? "Resume exposure" : "Start exposure";
  }
  function empty() {
    stop();
    blank();
    stop();
    draw();
    announce("Unexposed film loaded.");
  }
  function reset() {
    stop();
    by("set").value = "midway";
    by("slit").value = 185;
    by("rate").value = 60;
    by("dir").value = 1;
    time = 0;
    blank();
    sample(w);
    stop();
    draw();
    announce(
      "Midway sample developed. Start another exposure or load blank film.",
    );
  }
  action("run", () => {
    if (running) {
      stop();
      announce("Exposure paused.");
      return;
    }
    if (count === w) blank();
    running = true;
    by("run").textContent = "Pause exposure";
    Studio.showScene(surface);
    let last = null,
      debt = 0;
    function step(now) {
      if (last === null) last = now - 20;
      debt += Math.min(0.1, (now - last) / 1000) * +by("rate").value;
      last = now;
      const n = Math.floor(debt);
      if (n) {
        debt -= n;
        sample(n);
        draw();
      }
      if (count < w) frame = requestAnimationFrame(step);
      else {
        stop();
        announce("Film developed. Save your photograph.");
      }
    }
    frame = requestAnimationFrame(step);
  });
  action("step", () => {
    stop();
    if (count === w) blank();
    sample(8);
    stop();
    draw();
    announce(count + " columns exposed.");
  });
  function setSlit(x) {
    by("slit").value = clamp(Math.round((x - 40) / 2), 0, w - 1);
    draw();
  }
  Arts.gesture(
    (x, y) => {
      slitDrag = y >= 40 && y <= 247;
      if (slitDrag) setSlit(x);
    },
    (x) => {
      if (slitDrag) setSlit(x);
    },
    () => {
      slitDrag = false;
    },
  );
  Arts.key((k) => {
    if (k === "ArrowLeft" || k === "ArrowRight") {
      by("slit").value = clamp(
        +by("slit").value + (k === "ArrowLeft" ? -3 : 3),
        0,
        w - 1,
      );
      draw();
      return true;
    }
    if (k === " ") {
      by("step").click();
      return true;
    }
  });
  Arts.input("slit", draw);
  Arts.input("set", () => {
    time = 0;
    empty();
  });
  Arts.input("dir", () => {
    direction = +by("dir").value;
    draw();
  });
  action("new", empty);
  action("reset", reset);
  action("save", () => {
    if (!count) {
      announce("Expose a few columns before saving.");
      return;
    }
    Studio.png(film, "slit-scan-film.png");
  });
  reset();
})();
