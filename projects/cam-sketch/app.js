(function () {
  const { el, svg, status, download } = Studio;
  let stations,
    angle = 90,
    timer = null;
  function draw() {
    const cam = el("cam"),
      chart = el("chart");
    cam.replaceChildren();
    chart.replaceChildren();
    const L = Model.lift(stations, angle),
      center = [200, 180],
      base = 52,
      scale = 3;
    let points = [];
    for (let i = 0; i < 360; i += 2) {
      const r = base + scale * Model.lift(stations, i),
        a = ((i - angle) * Math.PI) / 180;
      points.push([center[0] + r * Math.sin(a), center[1] - r * Math.cos(a)]);
    }
    const line = (root, x1, y1, x2, y2, stroke) =>
      root.append(svg("line", { x1, y1, x2, y2, stroke }));
    cam.append(
      svg("circle", {
        cx: 200,
        cy: 180,
        r: 112,
        fill: "none",
        stroke: "#68877c",
        "stroke-dasharray": "2 5",
      }),
      svg("polygon", {
        points: points.join(" "),
        fill: "#d8ab65",
        stroke: "#f5d399",
        "stroke-width": 4,
      }),
      svg("circle", {
        cx: 200,
        cy: 180,
        r: 30,
        fill: "#8c704a",
        stroke: "#f1cb85",
        "stroke-width": 3,
      }),
      svg("circle", { cx: 200, cy: 180, r: 14, fill: "#2f4940" }),
    );
    const top = 180 - base - scale * L;
    cam.append(
      svg("rect", {
        x: 194,
        y: top - 83,
        width: 12,
        height: 77,
        fill: "#cfddcf",
        stroke: "#68897c",
      }),
      svg("rect", {
        x: 181,
        y: 29,
        width: 38,
        height: 13,
        rx: 3,
        fill: "#709184",
      }),
      svg("circle", {
        cx: 200,
        cy: top - 5,
        r: 5,
        fill: "#f1f3df",
        stroke: "#35453f",
      }),
    );
    for (const y of [0, 5, 10, 15, 20]) {
      const cy = 147 - 6 * y;
      line(chart, 32, cy, 424, cy, "#ced1bd");
      chart.append(
        svg("text", { x: 4, y: cy + 4, fill: "#47564c", "font-size": 11 }, y),
      );
    }
    const x = (a) => 32 + (a * 392) / 360;
    const curve = Array.from({ length: 181 }, (_, i) => [
      x(2 * i),
      147 - 6 * Model.lift(stations, 2 * i),
    ]);
    chart.append(
      svg("polygon", {
        points: [[32, 147], ...curve, [424, 147]].join(" "),
        fill: "#d8c495",
        opacity: 0.55,
      }),
      svg("polyline", {
        points: curve.join(" "),
        fill: "none",
        stroke: "#86602d",
        "stroke-width": 3,
      }),
    );
    line(chart, x(angle), 14, x(angle), 149, "#326955");
    chart.append(
      svg("circle", { cx: x(angle), cy: 147 - 6 * L, r: 5, fill: "#295844" }),
    );
    for (const a of [0, 90, 180, 270, 360])
      chart.append(
        svg(
          "text",
          { x: x(a), y: 168, "text-anchor": "middle", "font-size": 11 },
          a + "°",
        ),
      );
    el("reading").textContent = angle + "° · " + L.toFixed(2) + " mm lift";
    el("angle").value = angle;
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    el("run").textContent = "Turn shaft";
  }
  function preset() {
    stop();
    stations = Model.presets[el("preset").selectedIndex].slice();
    el("stations").replaceChildren();
    stations.forEach((v, i) => {
      const label = document.createElement("label"),
        n = document.createElement("input");
      label.textContent = i * 45 + "° (mm)";
      n.type = "number";
      n.min = 0;
      n.max = 20;
      n.step = 0.5;
      n.value = v;
      n.oninput = () => {
        if (!n.value || !n.validity.valid) {
          status(
            "Use 0–20 mm in half-millimetre steps. The plot keeps the last valid lift.",
          );
          return;
        }
        stations[i] = n.valueAsNumber;
        status("");
        draw();
      };
      label.append(n);
      el("stations").append(label);
    });
    angle = 90;
    status("");
    draw();
  }
  el("angle").oninput = (e) => {
    stop();
    angle = Number(e.target.value);
    draw();
  };
  el("preset").onchange = preset;
  el("reset").onclick = () => {
    el("preset").selectedIndex = 0;
    preset();
  };
  el("run").onclick = () => {
    if (timer) stop();
    else {
      Studio.showScene(el("cam"));
      timer = setInterval(() => {
        angle = (angle + 3) % 360;
        draw();
      }, 40);
      el("run").textContent = "Pause shaft";
    }
  };
  el("export").onclick = () =>
    download("cam-sketch-revolution.csv", Model.csv(stations), "text/csv");
  preset();
})();
