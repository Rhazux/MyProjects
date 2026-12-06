const $ = World.get,
  stage = $("exhibit"),
  a = World.add;
let patches,
  sim,
  mode = "scent",
  selected = 0,
  id = 0,
  last,
  layer,
  pathsLayer,
  foodsLayer,
  trailEls = [];
const colours = ["#618d63", "#d4814c", "#7e8fbd", "#ba7b96", "#8f9163"];
function staticField() {
  stage.innerHTML =
    '<defs><radialGradient id="earth"><stop stop-color="#f8eabf"/><stop offset="1" stop-color="#d4c393"/></radialGradient><g id="insect" fill="#573e2a" stroke="#573e2a"><path d="M-5 -2l-4 -5m7 5 -1 -6m4 6 3 -5m-9 10 -4 5m7 -5 -1 6m4 -6 3 5" fill="none" stroke-width="1.5"/><ellipse cx="-5" rx="4.3" ry="3.3"/><ellipse rx="2.6" ry="2.4"/><circle cx="4.4" r="2.5"/><path d="M6 -1l4 -3m-4 5 4 2" fill="none"/></g></defs>';
  a(stage, "rect", { width: 760, height: 420, fill: "url(#earth)" });
  for (let i = 0; i < 190; i++) {
    const x = (i * 167) % 758,
      y = (i * 113) % 418;
    a(stage, "path", {
      d: `M${x} ${y}l3 -1 3 1`,
      fill: "none",
      stroke: "#b49c73",
      opacity: 0.54,
    });
  }
  for (const [x, y, s] of [
    [30, 70, 1.3],
    [520, 399, 0.8],
    [716, 87, 1],
    [424, 33, 0.8],
    [164, 352, 0.75],
  ]) {
    const fern = a(stage, "g", {
      transform: `translate(${x} ${y}) scale(${s}) rotate(-21)`,
      fill: "#88925b",
      opacity: 0.72,
    });
    a(fern, "path", {
      d: "M0 10Q1 -10 8 -37",
      stroke: "#748557",
      fill: "none",
      "stroke-width": 2,
    });
    for (let i = 0; i < 5; i++) {
      a(fern, "ellipse", {
        cx: 3 + i * 0.8 - 4,
        cy: -i * 6,
        rx: 7 - i * 0.6,
        ry: 2.4,
        transform: `rotate(24 3 ${-i * 6})`,
      });
      a(fern, "ellipse", {
        cx: 6 + i * 0.8,
        cy: -i * 6 - 2,
        rx: 6 - i * 0.5,
        ry: 2.3,
        transform: `rotate(-24 7 ${-i * 6 - 2})`,
      });
    }
  }
  pathsLayer = a(stage, "g", {});
  foodsLayer = a(stage, "g", {});
  a(stage, "ellipse", { cx: 83, cy: 238, rx: 34, ry: 17, fill: "#b49362" });
  a(stage, "ellipse", { cx: 83, cy: 231, rx: 21, ry: 9, fill: "#493d2d" });
  a(
    stage,
    "text",
    {
      x: 45,
      y: 278,
      fill: "#51462d",
      "font-size": 15,
      "font-family": "Georgia",
    },
    "Nest",
  );
  layer = a(stage, "g", { id: "colony" });
  renderRoutes();
}
function renderRoutes() {
  pathsLayer.replaceChildren();
  foodsLayer.replaceChildren();
  trailEls = patches.map((p, i) => {
    const pts = Model.route(p)
      .map((v) => v.x + "," + v.y)
      .join(" ");
    const trail = a(pathsLayer, "polyline", {
      points: pts,
      fill: "none",
      stroke: colours[i],
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: 0.27,
    });
    a(pathsLayer, "polyline", {
      points: pts,
      fill: "none",
      stroke: colours[i],
      "stroke-dasharray": "3 6",
      "stroke-width": 2,
    });
    for (const v of p.via)
      a(pathsLayer, "circle", {
        cx: v.x,
        cy: v.y,
        r: 4,
        fill: "#fff4cc",
        stroke: colours[i],
        "stroke-width": 2,
      });
    const g = a(foodsLayer, "g", { transform: `translate(${p.x} ${p.y})` });
    for (let k = 0; k < 8; k++) {
      const angle = k * 2.39,
        rr = 5 + 1.6 * k;
      a(g, "ellipse", {
        cx: Math.cos(angle) * rr,
        cy: Math.sin(angle) * rr,
        rx: 4,
        ry: 6,
        fill: colours[i],
        stroke: "#6e624d",
        "stroke-width": 1,
        "data-patch": i,
        "data-grain": k,
      });
    }
    a(
      g,
      "text",
      {
        y: -24,
        "text-anchor": "middle",
        fill: "#4d4536",
        "font-size": 13,
        "font-family": "monospace",
      },
      "PATCH " + (i + 1),
    );
    return trail;
  });
}
function draw() {
  trailEls.forEach((v, i) =>
    v.setAttribute("stroke-width", 2 + sim.strength[i] * 1.65),
  );
  foodsLayer
    .querySelectorAll("[data-grain]")
    .forEach((v) =>
      v.setAttribute(
        "opacity",
        +v.dataset.grain < sim.supply[+v.dataset.patch] ? 1 : 0.16,
      ),
    );
  layer.replaceChildren();
  for (const ant of sim.ants) {
    const p =
      ant.patch < 0
        ? { ...Model.home, angle: 0 }
        : Model.point(
            Model.route(patches[ant.patch]),
            ant.back ? 1 - ant.progress : ant.progress,
          );
    const side = (ant.id % 5) - 2,
      g = a(layer, "g", {
        "data-ant": ant.id,
        transform: `translate(${(p.x + side * 2).toFixed(2)} ${(p.y + side * 2.6).toFixed(2)}) rotate(${(p.angle + (ant.back ? 180 : 0)).toFixed(1)})`,
      });
    a(g, "use", { href: "#insect" });
    if (ant.carrying)
      a(g, "circle", {
        cx: 7,
        cy: -2,
        r: 3.5,
        fill: colours[ant.patch],
        stroke: "#59482d",
      });
  }
  $("measure").value =
    sim.returned.reduce((a, b) => a + b, 0) +
    " grains delivered · " +
    sim.ants.filter((x) => x.carrying).length +
    " in transit · " +
    sim.time.toFixed(1) +
    " s";
}
function stop() {
  if (id) cancelAnimationFrame(id);
  id = 0;
  $("run").textContent = "Release ants";
}
function tick(now) {
  const dt = Math.min(0.09, Math.max(0, (now - (last ?? now)) / 1000));
  last = now;
  Model.advance(sim, patches, dt);
  draw();
  if (sim.ants.every((ant) => ant.patch < 0)) {
    stop();
    Studio.status("Every available grain reached the nest.");
  } else id = requestAnimationFrame(tick);
}
function play() {
  if (id) {
    stop();
    Studio.status("Colony paused.");
    return;
  }
  if (sim.ants.every((a) => a.patch < 0)) sim = Model.colony(patches);
  last = null;
  $("run").textContent = "Pause colony";
  id = requestAnimationFrame(tick);
  Studio.status("Foragers released.");
}
function rewind() {
  stop();
  sim = Model.colony(patches);
  staticField();
  draw();
  $("patch").replaceChildren(
    ...patches.map((_, i) => new Option("Patch " + (i + 1), i)),
  );
  $("patch").value = selected;
  $("undo").disabled = !patches[selected].via.length;
}
function place(x, y) {
  x = Math.max(90, Math.min(715, x));
  y = Math.max(34, Math.min(380, y));
  if (mode === "food") {
    if (patches.length >= 5) {
      Studio.status("All five patch markers are in use.");
      return;
    }
    patches.push({ x, y, via: [] });
    selected = patches.length - 1;
  } else {
    const via = patches[selected].via;
    if (via.length >= 4) {
      Studio.status("Remove a waypoint before adding a fifth.");
      return;
    }
    via.push({ x, y });
  }
  rewind();
  Studio.status("Route changed. Release the ants to compare it.");
}
function setMode(m) {
  mode = m;
  $("scent").setAttribute("aria-pressed", m === "scent");
  $("food").setAttribute("aria-pressed", m === "food");
}
$("patch").onchange = () => {
  selected = +$("patch").value;
  $("undo").disabled = !patches[selected].via.length;
};
$("scent").onclick = () => setMode("scent");
$("food").onclick = () => setMode("food");
$("place").onclick = () => place(+$("x").value, +$("y").value);
stage.onpointerdown = (e) => {
  const p = World.point(stage, e);
  place(p.x, p.y);
};
$("undo").onclick = () => {
  patches[selected].via.pop();
  rewind();
};
$("run").onclick = play;
$("rewind").onclick = () => {
  rewind();
  play();
};
$("reset").onclick = () => {
  patches = Model.defaults();
  selected = 0;
  setMode("scent");
  rewind();
  Studio.status("Meadow restored.");
};
$("export").onclick = () =>
  Studio.download(
    "ant-atlas-census.csv",
    [
      "patch,food_remaining,in_transit,delivered,trail_strength,waypoints",
      ...patches.map((p, i) =>
        [
          i + 1,
          sim.supply[i],
          sim.ants.filter((a) => a.patch === i && a.carrying).length,
          sim.returned[i],
          sim.strength[i].toFixed(2),
          p.via.length,
        ].join(","),
      ),
    ].join("\n"),
    "text/csv",
  );
$("reset").click();
