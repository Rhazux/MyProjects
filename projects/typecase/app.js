(function () {
  const { el, svg, status, download } = Studio;
  let stock,
    selected = "T";
  const palettes = [
    ["#f2c65f", "#292c2b", "#b3482d"],
    ["#f6ead3", "#81334b", "#d48c83"],
    ["#d2ece3", "#1e4d58", "#379c96"],
  ];
  function draw() {
    const root = el("poster");
    let proof;
    try {
      proof = Model.compose(el("copy").value, stock);
      status("");
    } catch (e) {
      status(e.message + " Showing the last valid proof.");
      el("export").disabled = true;
      return;
    }
    const [paper, ink, accent] = palettes[el("palette").selectedIndex];
    root.replaceChildren(
      svg("rect", { width: 400, height: 484, fill: paper }),
      svg("rect", {
        x: 15,
        y: 16,
        width: 370,
        height: 452,
        fill: "none",
        stroke: ink,
        "stroke-width": 3,
      }),
    );
    for (let i = 0; i < 20; i++) {
      const x = 23 + i * 18;
      root.append(
        svg("path", {
          d: `M${x} 45l8 -13 8 13z M${x} 439l8 13 8 -13z`,
          fill: accent,
        }),
      );
    }
    const h = Math.min(116, 320 / proof.rows.length);
    proof.rows.forEach((row, i) => {
      const cell = Math.min(338 / Math.max(1, row.length), h * 0.8),
        width = row.length * cell;
      const start = [(400 - width) / 2, 30, 370 - width][
          el("layout").selectedIndex
        ],
        y = 242 + (i - (proof.rows.length - 1) / 2) * h;
      row.forEach(({ c, available }, j) => {
        if (c === " ") return;
        const x = start + j * cell;
        if (!available) {
          root.append(
            svg("rect", {
              x: x + 2,
              y: y - h * 0.36,
              width: Math.max(1, cell - 4),
              height: h * 0.73,
              fill: "none",
              stroke: accent,
              "stroke-width": 2,
              "stroke-dasharray": "5 3",
            }),
          );
        }
        root.append(
          svg(
            "text",
            {
              x: x + cell / 2,
              y: y + h * 0.27,
              "text-anchor": "middle",
              "font-family": "Georgia,serif",
              "font-weight": "bold",
              "font-size": h * 0.83,
              textLength: cell * 0.94,
              lengthAdjust: "spacingAndGlyphs",
              fill: available ? ink : accent,
              opacity: available ? 1 : 0.4,
            },
            c,
          ),
        );
      });
    });
    el("tray").replaceChildren();
    for (const c of Model.letters) {
      const b = document.createElement("button"),
        n = document.createElement("small");
      b.append(c, n);
      n.textContent = proof.remaining[c];
      b.setAttribute(
        "aria-label",
        c + ", " + proof.remaining[c] + " remaining",
      );
      b.setAttribute("aria-pressed", selected === c);
      b.onclick = () => {
        selected = c;
        draw();
        el("tray").children[Model.letters.indexOf(c)].focus();
      };
      el("tray").append(b);
    }
    el("stock").textContent = selected + " · " + stock[selected] + " in drawer";
    el("minus").disabled = !stock[selected];
    el("plus").disabled = stock[selected] >= 20;
    const m = proof.missing[0];
    el("proof").textContent = m
      ? `Missing ${m.letter} on line ${m.row + 1}, position ${m.col + 1} · ${proof.missing.length} short.`
      : "All letters set. Ready to print.";
    el("export").disabled = !!m;
  }
  el("copy").oninput = el("layout").onchange = el("palette").onchange = draw;
  el("plus").onclick = () => {
    stock[selected]++;
    draw();
  };
  el("minus").onclick = () => {
    stock[selected]--;
    draw();
  };
  el("export").onclick = () => {
    const out = el("poster").cloneNode(true);
    out.removeAttribute("id");
    out.setAttribute("width", "400");
    out.setAttribute("height", "484");
    download(
      "typecase-poster.svg",
      new XMLSerializer().serializeToString(out),
      "image/svg+xml",
    );
  };
  el("reset").onclick = () => {
    stock = Model.drawer();
    selected = "T";
    el("copy").value = "NIGHT\nMARKET";
    el("layout").selectedIndex = el("palette").selectedIndex = 0;
    draw();
  };
  el("reset").click();
})();
