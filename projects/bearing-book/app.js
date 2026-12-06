(function () {
  const { el, svg, status, download } = Studio;
  let stations;
  const map = el("map"),
    paint = ["#9c492c", "#355e67"];
  function point(tag, attrs, t) {
    const n = svg(tag, attrs, t);
    map.append(n);
    return n;
  }
  function draw() {
    map.replaceChildren();
    point("rect", { width: 600, height: 420, fill: "#ede9cf" });
    for (const [cx, cy, r] of [
      [85, 95, 89],
      [460, 105, 79],
      [335, 360, 104],
    ])
      for (let k = 1; k <= 8; k++) {
        const pts = [];
        for (let i = 0; i < 90; i++) {
          const a = (i * Math.PI) / 45,
            rad =
              ((r * k) / 8) *
              (1 + 0.11 * Math.cos(3 * a) + 0.08 * Math.sin(5 * a));
          pts.push([
            cx + rad * Math.cos(a) * 1.44,
            cy + rad * Math.sin(a) * 0.74,
          ]);
        }
        point("polygon", {
          points: pts.join(" "),
          stroke: k % 4 ? "#bcc29c" : "#939f77",
          "stroke-width": k % 4 ? 0.8 : 1.4,
          fill: "none",
        });
      }
    for (let x = 0; x <= 600; x += 50)
      point("line", {
        x1: x,
        x2: x,
        y1: 0,
        y2: 420,
        stroke: "#7e968139",
        "stroke-dasharray": "3 3",
      });
    for (let y = 20; y < 420; y += 50)
      point("line", {
        x1: 0,
        x2: 600,
        y1: y,
        y2: y,
        stroke: "#7e968139",
        "stroke-dasharray": "3 3",
      });
    point("path", {
      d: "M-10 267C85 211 116 308 218 272S302 189 377 193s118 93 237 29",
      fill: "none",
      stroke: "#92b8bc",
      "stroke-width": 9,
    });
    point(
      "text",
      {
        x: 22,
        y: 32,
        fill: "#435548",
        "font-family": "Georgia",
        "font-size": 15,
      },
      "WREN INLET",
    );
    point(
      "text",
      { x: 552, y: 31, fill: "#435548", "font-weight": "bold" },
      "↑ N",
    );
    point("path", { d: "M22 384v6h50v-6", stroke: "#40554b", fill: "none" });
    point("text", { x: 22, y: 406, fill: "#40554b", "font-size": 12 }, "10 m");
    stations.forEach((s, j) => {
      const [u, v] = Model.vector(s.deg),
        sx = s.x * 5,
        sy = 420 - 5 * s.y;
      if (el("envelope").checked) {
        const ends = [-1, 1].map((off) => {
          const [a, b] = Model.vector(s.deg + off);
          return [sx + 850 * a, sy - 850 * b];
        });
        point("polygon", {
          points: [[sx, sy], ...ends].join(" "),
          fill: paint[j],
          opacity: 0.18,
        });
      }
      point("line", {
        x1: sx,
        y1: sy,
        x2: sx + 850 * u,
        y2: sy - 850 * v,
        stroke: paint[j],
        "stroke-width": 2.5,
        "stroke-dasharray": j ? "8 3" : "",
      });
      point("circle", {
        cx: sx,
        cy: sy,
        r: 9,
        fill: paint[j],
        stroke: "white",
        "stroke-width": 2,
      });
      point(
        "text",
        {
          x: Math.min(495, sx + 12),
          y: Math.max(14, sy - 9),
          fill: paint[j],
          "font-weight": "bold",
        },
        (j ? "B" : "A") + " · " + s.deg + "°",
      );
    });
    const f = Model.fix(...stations);
    if (f.state === "fix") {
      const x = f.x * 5,
        y = 420 - f.y * 5;
      point("circle", {
        cx: x,
        cy: y,
        r: 8,
        fill: "#f4c675",
        stroke: "#323e35",
        "stroke-width": 2,
      });
      el("fix").textContent =
        `Fix · E ${f.x.toFixed(1)} m / N ${f.y.toFixed(1)} m` +
        (x < 0 || x > 600 || y < 0 || y > 420 ? " · outside sheet" : "");
    } else
      el("fix").textContent =
        f.state === "parallel"
          ? "Parallel sightings · no unique fix."
          : "The intersection lies behind a station.";
    const s = stations[el("station").selectedIndex];
    el("east").value = s.x;
    el("north").value = s.y;
    el("angle").value = s.deg;
    el("degrees").textContent = s.deg.toFixed(1) + "°";
  }
  el("angle").oninput = (e) => {
    stations[el("station").selectedIndex].deg = Number(e.target.value);
    draw();
  };
  for (const [id, key] of [
    ["east", "x"],
    ["north", "y"],
  ])
    el(id).onchange = (e) => {
      if (e.target.value === "" || !e.target.validity.valid) {
        status("Enter a whole coordinate within the map.");
        draw();
        return;
      }
      stations[el("station").selectedIndex][key] = e.target.valueAsNumber;
      status("");
      draw();
    };
  map.onclick = (e) => {
    const r = map.getBoundingClientRect(),
      s = stations[el("station").selectedIndex];
    s.x = Math.max(
      0,
      Math.min(120, Math.round(((e.clientX - r.left) * 120) / r.width)),
    );
    s.y = Math.max(
      0,
      Math.min(84, Math.round(84 - ((e.clientY - r.top) * 84) / r.height)),
    );
    draw();
  };
  el("station").onchange = el("envelope").onchange = draw;
  el("save").onclick = () =>
    download(
      "bearing-book-survey.svg",
      new XMLSerializer().serializeToString(map),
      "image/svg+xml",
    );
  el("reset").onclick = () => {
    stations = [
      { x: 20, y: 20, deg: 45 },
      { x: 80, y: 20, deg: 315 },
    ];
    el("station").selectedIndex = 0;
    el("envelope").checked = true;
    status("");
    draw();
  };
  el("reset").click();
})();
