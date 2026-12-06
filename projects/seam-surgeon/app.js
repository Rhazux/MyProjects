"use strict";
(() => {
  const {
    by,
    surface,
    ctx,
    rect,
    line,
    circle,
    label,
    action,
    clamp,
    announce,
  } = Arts;
  const off = document.createElement("canvas"),
    g = off.getContext("2d", { willReadFrequently: true });
  let img,
    path,
    cost,
    tool,
    history,
    energyMap = false,
    cursor = [76, 47],
    frame = 0,
    running = false,
    dabs = false,
    prev = null;
  function motif(scene) {
    off.width = 160;
    off.height = 96;
    g.imageSmoothingEnabled = false;
    const box = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    const p = (pts, c) => {
      g.fillStyle = c;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    };
    const disc = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    };
    box(0, 0, 160, 96, scene === "harbour" ? "#ffc793" : "#f4b77d");
    disc(125, 18, 11, "#ffdf9a");
    if (scene === "harbour") {
      p(
        [
          [0, 44],
          [23, 28],
          [35, 34],
          [52, 20],
          [76, 43],
          [102, 32],
          [130, 42],
          [160, 32],
          [160, 60],
          [0, 60],
        ],
        "#bd9290",
      );
      box(0, 45, 160, 51, "#63999a");
      p(
        [
          [0, 53],
          [51, 44],
          [84, 52],
          [64, 62],
          [0, 66],
        ],
        "#c99a75",
      );
      for (let i = 0; i < 8; i++) {
        const x = i * 7 - 4,
          y = 43 - Math.sin(i * 0.53) * 4;
        box(x, y, 7, 9, ["#ece0bd", "#ce7654", "#eabc7c"][i % 3]);
        p(
          [
            [x - 1, y],
            [x + 3, y - 5],
            [x + 8, y],
          ],
          "#775d64",
        );
        box(x + 2, y + 2, 1, 2, "#626873");
      }
      p(
        [
          [80, 54],
          [89, 46],
          [115, 45],
          [117, 51],
          [130, 55],
          [103, 59],
        ],
        "#6c7675",
      );
      p(
        [
          [96, 47],
          [99, 20],
          [104, 20],
          [108, 47],
        ],
        "#f9e4b7",
      );
      box(99, 27, 6, 5, "#b65247");
      box(98, 36, 8, 5, "#b65247");
      box(98, 17, 7, 5, "#354e59");
      p(
        [
          [96, 17],
          [101, 12],
          [107, 17],
        ],
        "#a24c44",
      );
      for (let i = 0; i < 22; i++) {
        let x = (i * 31) % 157,
          y = 62 + ((i * 7) % 31);
        box(x, y, 3 + (i % 11), 1, i % 3 ? "#8db4aa" : "#477e85");
      }
      for (const [x, y, s] of [
        [121, 69, 1],
        [52, 77, 0.8],
        [148, 59, 0.55],
      ]) {
        p(
          [
            [x - 7 * s, y],
            [x + 8 * s, y],
            [x + 4 * s, y + 3 * s],
            [x - 4 * s, y + 3 * s],
          ],
          "#4c6066",
        );
        p(
          [
            [x, y - 14 * s],
            [x, y - 1],
            [x - 6 * s, y - 1],
          ],
          "#f8deb4",
        );
        p(
          [
            [x + 1, y - 10 * s],
            [x + 5 * s, y - 1],
            [x + 1, y - 1],
          ],
          "#c26e56",
        );
      }
    } else {
      p(
        [
          [0, 41],
          [15, 26],
          [28, 26],
          [35, 38],
          [56, 36],
          [73, 22],
          [90, 28],
          [98, 45],
          [121, 41],
          [130, 25],
          [147, 26],
          [160, 46],
          [160, 96],
          [0, 96],
        ],
        "#bd7264",
      );
      p(
        [
          [0, 53],
          [35, 46],
          [49, 59],
          [82, 44],
          [102, 42],
          [127, 49],
          [160, 38],
          [160, 96],
          [0, 96],
        ],
        "#a65545",
      );
      p(
        [
          [0, 72],
          [46, 58],
          [71, 70],
          [106, 55],
          [135, 59],
          [160, 48],
          [160, 96],
          [0, 96],
        ],
        "#db9867",
      );
      for (let i = 0; i < 9; i++) {
        box(i * 20, 56, 3, 21 + (i % 3), "#654b48");
      }
      box(0, 54, 160, 3, "#5a4a49");
      for (let i = 0; i < 5; i++) {
        const x = 28 + i * 17;
        box(x, 45, 16, 8, i === 0 ? "#37484b" : "#547076");
        box(x + 2, 43, 13, 2, "#38464b");
        for (let j = 0; j < 3; j++) box(x + 3 + j * 4, 47, 2, 3, "#edcb90");
        disc(x + 4, 54, 2, "#3e4144");
        disc(x + 12, 54, 2, "#3e4144");
      }
      for (let i = 0; i < 10; i++) {
        let x = (i * 39) % 159,
          y = 80 + ((i * 7) % 14);
        box(x, y - 7, 1, 8, "#526e59");
        box(x + 1, y - 5, 2, 1, "#526e59");
        box(x + 2, y - 7, 1, 3, "#526e59");
      }
    }
    return {
      w: 160,
      h: 96,
      data: g.getImageData(0, 0, 160, 96).data,
      mask: new Int8Array(160 * 96),
    };
  }
  function scan() {
    cost = Carve.energy(img);
    path = Carve.seam(img, cost);
  }
  function origin() {
    const scale = 3.85;
    return [(800 - img.w * scale) / 2, 61, scale];
  }
  function draw() {
    const [x, y, s] = origin();
    rect(0, 0, 800, 490, "#23342f");
    rect(x - 9, y - 9, img.w * s + 18, img.h * s + 18, "#ddceac");
    const pixels = new Uint8ClampedArray(img.data);
    for (let i = 0; i < img.mask.length; i++) {
      if (energyMap) {
        const e = clamp((cost[i] - 10000 * img.mask[i]) * 0.43, 0, 255);
        pixels[4 * i] = e;
        pixels[4 * i + 1] = e * 0.88 + 18;
        pixels[4 * i + 2] = e * 0.64 + 25;
      }
      if (img.mask[i]) {
        const color = img.mask[i] > 0 ? [42, 221, 163] : [250, 82, 121];
        for (let c = 0; c < 3; c++)
          pixels[4 * i + c] = 0.4 * pixels[4 * i + c] + 0.6 * color[c];
      }
    }
    off.width = img.w;
    off.height = img.h;
    g.putImageData(new ImageData(pixels, img.w, img.h), 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, x, y, img.w * s, img.h * s);
    const points = Array.from(path, (v, i) => [
      x + (v + 0.5) * s,
      y + (i + 0.5) * s,
    ]);
    Arts.poly(points, null, "#392d42", 3.7, false);
    Arts.poly(points, null, "#fff39b", 1.9, false);
    circle(
      x + (cursor[0] + 0.5) * s,
      y + (cursor[1] + 0.5) * s,
      +by("radius").value * s,
      null,
      "#f1f3df",
      1.8,
    );
    label("SEAM PREVIEW", 26, 32, "#d4d8c6");
    label(img.w + " × " + img.h + " PX", 776, 33, "#f6dfb4", 17, "right");
    label("ORIGINAL 160 PX", 26, 465, "#b1bead");
    label(160 - img.w + " PATHS REMOVED", 776, 465, "#f3d9ac", 14, "right");
    for (const id of ["protect", "remove", "erase"])
      by(id).setAttribute("aria-pressed", String(id === tool));
    by("energy").setAttribute("aria-pressed", String(energyMap));
    by("radiusOut").value = by("radius").value + " px";
  }
  function stop() {
    running = false;
    cancelAnimationFrame(frame);
    by("cut").disabled = false;
  }
  function restore() {
    stop();
    img = motif(by("scene").value);
    tool = "protect";
    history = [];
    energyMap = false;
    cursor = [76, 47];
    scan();
    draw();
    announce("The highlighted seam follows the lowest total energy.");
  }
  function stamp(cx, cy) {
    const r = +by("radius").value,
      v = tool === "protect" ? 1 : tool === "remove" ? -1 : 0;
    for (let y = Math.max(0, cy - r); y <= Math.min(img.h - 1, cy + r); y++) {
      for (let x = Math.max(0, cx - r); x <= Math.min(img.w - 1, cx + r); x++)
        if (Math.hypot(x - cx, y - cy) <= r) img.mask[y * img.w + x] = v;
    }
  }
  function dab(x, y) {
    const [ox, oy, s] = origin(),
      cx = Math.floor((x - ox) / s),
      cy = Math.floor((y - oy) / s);
    if (cx < 0 || cx >= img.w || cy < 0 || cy >= img.h) return;
    cursor = [cx, cy];
    const steps = prev
      ? Math.max(1, Math.ceil(Math.hypot(cx - prev[0], cy - prev[1]) / 3))
      : 1;
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      stamp(
        prev ? Math.round(prev[0] + f * (cx - prev[0])) : cx,
        prev ? Math.round(prev[1] + f * (cy - prev[1])) : cy,
      );
    }
    prev = cursor;
    scan();
    draw();
  }
  Arts.gesture(
    (x, y) => {
      if (running) return;
      dabs = true;
      prev = null;
      dab(x, y);
    },
    (x, y) => {
      if (dabs) dab(x, y);
    },
    () => {
      dabs = false;
      prev = null;
    },
  );
  Arts.key((k) => {
    if (running) return;
    const d = {
      ArrowLeft: [-2, 0],
      ArrowRight: [2, 0],
      ArrowUp: [0, -2],
      ArrowDown: [0, 2],
    }[k];
    if (d) {
      cursor = [
        clamp(cursor[0] + d[0], 0, img.w - 1),
        clamp(cursor[1] + d[1], 0, img.h - 1),
      ];
      draw();
      return true;
    }
    if (k === " ") {
      stamp(...cursor);
      scan();
      draw();
      return true;
    }
  });
  for (const id of ["protect", "remove", "erase"])
    action(id, () => {
      tool = id;
      draw();
    });
  Arts.input("scene", restore);
  Arts.input("radius", draw);
  action("energy", () => {
    energyMap = !energyMap;
    draw();
  });
  action("cut", () => {
    if (running) return;
    let left = Math.min(+by("batch").value, img.w - 45);
    if (left <= 0) {
      announce("The plate has reached its minimum width.");
      return;
    }
    history.push({ ...img, mask: img.mask.slice() });
    if (history.length > 20) history.shift();
    running = true;
    by("cut").disabled = true;
    Studio.showScene(surface);
    let prevTime = null;
    function step(now) {
      if (prevTime === null || now - prevTime >= 85) {
        img = Carve.cut(img, path);
        cursor[0] = clamp(cursor[0], 0, img.w - 1);
        scan();
        draw();
        prevTime = now;
        left--;
      }
      if (left > 0) frame = requestAnimationFrame(step);
      else {
        stop();
        announce("Image carved to " + img.w + " pixels wide.");
      }
    }
    frame = requestAnimationFrame(step);
  });
  action("undo", () => {
    if (!history.length) return;
    stop();
    img = history.pop();
    scan();
    draw();
    announce("Previous width and brush marks restored.");
  });
  action("reset", () => {
    by("scene").value = "harbour";
    restore();
  });
  action("save", () => {
    const c = document.createElement("canvas");
    c.width = img.w;
    c.height = img.h;
    c.getContext("2d").putImageData(
      new ImageData(img.data, img.w, img.h),
      0,
      0,
    );
    Studio.png(c, "seam-carved-illustration.png");
  });
  restore();
})();
