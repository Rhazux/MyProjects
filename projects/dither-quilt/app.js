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
  const sets = [
    ["#273f3e", "#ab6651", "#d5a060", "#ece0b7"],
    ["#202839", "#6c7693", "#c0899a", "#f4e3ba"],
    ["#304132", "#769064", "#a4ba95", "#f1dfaa"],
  ];
  const W = 80,
    H = 56;
  let palette, setIdx, src, raw, result, probeX, probeY;
  function source(id) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    const round = (x, y, r, a, b) => {
      const q = g.createRadialGradient(x - r * 0.4, y - r * 0.5, 0.1, x, y, r);
      q.addColorStop(0, a);
      q.addColorStop(1, b);
      g.fillStyle = q;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    };
    const gr = g.createLinearGradient(0, 0, 80, 56);
    gr.addColorStop(0, "#8cb1a3");
    gr.addColorStop(1, "#d4c393");
    g.fillStyle = gr;
    g.fillRect(0, 0, 80, 56);
    g.fillStyle = "#a37161";
    g.fillRect(0, 36, 80, 20);
    g.fillStyle = "#ccc2a1";
    g.fillRect(8, 4, 18, 29);
    g.strokeStyle = "#728f85";
    g.lineWidth = 1;
    g.strokeRect(10, 6, 14, 25);
    g.fillStyle = "#655c50";
    g.beginPath();
    g.ellipse(43, 45, 28, 5, 0, 0, Math.PI * 2);
    g.fill();
    if (id === "citrus") {
      g.fillStyle = "#647762";
      g.fillRect(53, 19, 10, 18);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = i % 2 ? "#698461" : "#466a51";
        g.beginPath();
        g.ellipse(
          54 + (i % 3) * 3,
          11 + i * 2,
          3,
          7,
          i % 2 ? -0.7 : 0.7,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
      round(34, 30, 10, "#f6c55f", "#bb6435");
      round(45, 34, 11, "#efaa56", "#a45336");
      round(25, 36, 8, "#f4cb69", "#bf713c");
      g.fillStyle = "#bacea6";
      g.beginPath();
      g.ellipse(37, 39, 23, 10, 0, 0, Math.PI);
      g.fill();
      g.fillStyle = "#395c58";
      g.fillRect(14, 39, 46, 2);
    } else {
      g.fillStyle = "#d3a865";
      g.beginPath();
      g.moveTo(24, 30);
      g.lineTo(13, 23);
      g.lineTo(20, 37);
      g.lineTo(29, 38);
      g.fill();
      g.strokeStyle = "#9f724d";
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(49, 31, 9, 7, 0, 0, Math.PI * 2);
      g.stroke();
      round(36, 33, 13, "#ecd493", "#a77648");
      g.fillStyle = "#647e72";
      g.fillRect(27, 20, 19, 2);
      round(36, 18, 3, "#a3b29a", "#577466");
      g.fillStyle = "#dfd0a8";
      g.fillRect(59, 35, 12, 8);
      g.fillStyle = "#7e8d77";
      g.fillRect(58, 43, 16, 2);
    }
    return c;
  }
  function compute() {
    src = source(by("image").value);
    const rgba = src.getContext("2d").getImageData(0, 0, W, H).data;
    raw = Uint8Array.from(
      { length: W * H * 3 },
      (_, i) => rgba[Math.floor(i / 3) * 4 + (i % 3)],
    );
    result = Model.print(raw, W, H, palette.map(Model.rgb), by("method").value);
  }
  function proof(rows) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    const im = g.createImageData(W, H),
      ink = palette.map(Model.rgb);
    for (let i = 0; i < W * H; i++) {
      const color =
        i < rows * W
          ? ink[result.out[i]]
          : (Math.floor(i / W) + (i % W)) % 2
            ? [225, 216, 190]
            : [233, 225, 199];
      im.data.set([...color, 255], i * 4);
    }
    g.putImageData(im, 0, 0);
    return c;
  }
  const x1 = 29,
    x2 = 409,
    top = 86,
    step = 4.5;
  function draw() {
    const rows = +by("rows").value;
    Plate.frame(
      "#353c39",
      "FOUR-INK PROOF",
      by("method").selectedOptions[0].text.toUpperCase(),
      "#f3e5bf",
    );
    label("ORIGINAL", x1, 69, "#e5d3ab", 13);
    label("PRINT", x2, 69, "#e5d3ab", 13);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, x1, top, 360, 252);
    ctx.drawImage(proof(rows), x2, top, 360, 252);
    for (const x of [x1, x2]) {
      ctx.strokeStyle = "#fff6d8";
      ctx.lineWidth = 2;
      ctx.strokeRect(
        x + (probeX - 2) * step,
        top + (probeY - 2) * step,
        5 * step,
        5 * step,
      );
    }
    if (rows < H)
      line(x2, top + rows * step, x2 + 360, top + rows * step, "#ab6049", 2);
    for (let y = -2; y <= 2; y++)
      for (let x = -2; x <= 2; x++) {
        const i = clamp(probeY + y, 0, 55) * W + clamp(probeX + x, 0, 79);
        rect(
          29 + (x + 2) * 18,
          366 + (y + 2) * 18,
          17,
          17,
          palette[result.out[i]],
        );
      }
    label("LOUPE  " + probeX + " / " + probeY, 144, 389, "#f6e8ca", 14);
    label(
      "Residual " + result.error[probeY * W + probeX].toFixed(1),
      144,
      416,
      "#d4cfb8",
      13,
    );
    label("INK WELLS", 411, 380, "#dfd2ac", 12);
    palette.forEach((p, i) => {
      rect(411 + i * 81, 397, 65, 41, p);
      if (i === +by("well").value)
        line(411 + i * 81, 446, 476 + i * 81, 446, "#f9e9bd", 3);
    });
    by("column").value = probeX;
    by("columnOut").value = probeX;
    by("rowsOut").value = rows + "/56";
    by("custom").value = palette[+by("well").value];
  }
  function reset() {
    setIdx = 0;
    palette = sets[0].slice();
    by("well").value = "0";
    by("image").value = "citrus";
    by("method").value = "diffuse";
    by("rows").value = 46;
    probeX = 40;
    probeY = 30;
    compute();
    draw();
    announce("Citrus proof loaded.");
  }
  function probe(x, y) {
    if (y < top || y > top + 252) return;
    const ox = x >= x2 ? x2 : x1;
    probeX = clamp(Math.floor((x - ox) / step), 0, 79);
    probeY = clamp(Math.floor((y - top) / step), 0, 55);
    draw();
  }
  Arts.gesture(probe, probe);
  input("rows", () => {
    probeY = clamp(+by("rows").value - 1, 0, 55);
    draw();
  });
  input("column", () => {
    probeX = +by("column").value;
    draw();
  });
  input("well", draw);
  input("custom", () => {
    palette[+by("well").value] = by("custom").value;
    compute();
    draw();
  });
  for (const id of ["image", "method"])
    input(id, () => {
      compute();
      draw();
    });
  action("next", () => {
    by("rows").value = Math.min(56, +by("rows").value + 1);
    draw();
  });
  action("all", () => {
    by("rows").value = 56;
    draw();
  });
  action("palette", () => {
    setIdx = (setIdx + 1) % sets.length;
    palette = sets[setIdx].slice();
    compute();
    draw();
  });
  action("save", () => {
    if (+by("rows").value === 0) {
      announce("Print at least one row.");
      return;
    }
    Studio.png(proof(+by("rows").value), "four-ink-proof.png");
  });
  action("reset", reset);
  reset();
})();
