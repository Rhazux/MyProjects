(function () {
  const { el, svg, status } = Studio;
  let titles,
    sheets,
    index = 0,
    side = 0;
  function leaf(n) {
    const p = document.createElement("article"),
      title = document.createElement("span"),
      num = document.createElement("b");
    p.className =
      "leaf " + (n > titles.length ? "blank" : n === 1 ? "cover" : "");
    title.textContent = titles[n - 1] || "Intentionally blank";
    num.textContent = String(n).padStart(2, "0");
    const art = svg("svg", { viewBox: "0 0 160 90", "aria-hidden": "true" });
    if (n <= titles.length) {
      for (let i = 0; i < 8; i++) {
        const y = 20 + i * 6;
        art.append(
          svg("path", {
            d: `M0 ${y} Q40 ${y - 22 - (n % 4) * 4} 80 ${y} T160 ${y}`,
            stroke: "currentColor",
            fill: "none",
            "stroke-width": i === 4 ? 2 : 1,
            opacity: 0.65,
          }),
        );
      }
      art.append(
        svg("circle", {
          cx: 35 + ((n * 17) % 90),
          cy: 18,
          r: 9,
          fill: "currentColor",
        }),
      );
    }
    p.append(num, art, title);
    return p;
  }
  function spread(pair) {
    const s = document.createElement("div");
    s.className = "sheetSpread";
    s.append(...pair.map(leaf));
    return s;
  }
  function draw() {
    el("spread").replaceChildren(spread(sheets[index][side]));
    el("sheet").textContent = `Sheet ${index + 1} of ${sheets.length}`;
    el("caption").textContent =
      (side ? "Back" : "Front") + " · pages " + sheets[index][side].join(" / ");
    el("prev").disabled = index === 0;
    el("next").disabled = index === sheets.length - 1;
    el("summary").textContent =
      `${titles.length} pages · ${sheets.length} sheets · ${sheets.length * 4 - titles.length} blanks`;
    el("printSheets").replaceChildren(...sheets.flat().map(spread));
  }
  function apply() {
    try {
      const next = el("titles")
        .value.trim()
        .split(/\r?\n/)
        .map((x) => x.trim());
      const result = Model.impose(next, el("binding").selectedIndex === 1);
      titles = next;
      sheets = result;
      index = side = 0;
      draw();
      status("");
    } catch (e) {
      status(e.message + " Showing the last valid proof.");
    }
  }
  el("apply").onclick = apply;
  el("binding").onchange = apply;
  el("prev").onclick = () => {
    index--;
    draw();
  };
  el("next").onclick = () => {
    index++;
    draw();
  };
  el("flip").onclick = () => {
    side = 1 - side;
    draw();
  };
  el("print").onclick = () => window.print();
  el("reset").onclick = () => {
    el("binding").selectedIndex = 0;
    el("titles").value = Model.example.join("\n");
    apply();
  };
  el("reset").click();
})();
