const $ = (id) => document.getElementById(id);
function download(blob, name) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function position(event, svg) {
  const p = new DOMPoint(event.clientX, event.clientY);
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
let poly = shapes.Airfoil.map((p) => [...p]),
  angle = 0,
  probes = [],
  drawing = false,
  stroke = null,
  field;
const svg = $("exhibit"),
  fixed = Array.from({ length: 15 }, (_, i) => [2, 17 + i * 22]);
function run() {
  field = solve(rotate(poly, angle));
  draw();
}
function line(p) {
  return p
    .map((a, i) => (i ? "L" : "M") + a[0].toFixed(1) + " " + a[1].toFixed(1))
    .join(" ");
}
function draw() {
  let art =
    '<defs><linearGradient id="tunnel" x2="0.8" y2="1"><stop stop-color="#132f39"/><stop offset="1" stop-color="#23494c"/></linearGradient><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#79918b" opacity=".29" stroke-width=".7"/></pattern><linearGradient id="body" x2=".2" y2="1"><stop stop-color="#ffe2aa"/><stop offset="1" stop-color="#ad795b"/></linearGradient></defs><rect width="640" height="352" fill="url(#tunnel)"/><rect width="640" height="352" fill="url(#grid)"/>';
  [...fixed, ...probes].forEach(([x, y], i) => {
    const points = trace(field, x, y),
      custom = i >= fixed.length;
    art +=
      '<path d="' +
      line(points) +
      '" stroke="' +
      (custom ? "#ffbf6a" : "#93cebf") +
      '" stroke-opacity="' +
      (custom ? 1 : 0.75) +
      '" stroke-width="' +
      (custom ? 2.5 : 1.55) +
      '" fill="none"/>';
    for (let n = (i * 17) % 30; n < points.length; n += 34) {
      const [px, py, speed] = points[n];
      art +=
        '<circle cx="' +
        px +
        '" cy="' +
        py +
        '" r="' +
        (custom ? 2.3 : 1.6) +
        '" fill="' +
        (speed > 1.18 ? "#f8bc75" : speed < 0.85 ? "#77c3e1" : "#d7ebd8") +
        '"/>';
    }
    if (custom)
      art +=
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="4" fill="none" stroke="#ffc476"/>';
  });
  art +=
    '<path d="' +
    line(field.poly) +
    'Z" fill="url(#body)" stroke="#ffedc8" stroke-width="2"/>';
  if (stroke)
    art +=
      '<path d="' +
      line(stroke) +
      '" stroke="#ffad6e" stroke-width="3" fill="none"/>';
  svg.innerHTML = art;
  $("deg").textContent = angle + "°";
  $("readout").textContent = probes.length + " / 12 CUSTOM FILAMENTS";
}
function sync() {
  $("vertices").value = poly.map((p) => p.map(Math.round).join(",")).join(" ");
  $("angle").value = angle;
  $("sketch").setAttribute("aria-pressed", String(drawing));
  run();
}
function release(x, y) {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    x < 2 ||
    x > 620 ||
    y < 3 ||
    y > 348
  ) {
    $("status").textContent =
      "Choose X between 2 and 620 and Y between 3 and 348.";
    return;
  }
  if (inside([x, y], field.poly)) {
    $("status").textContent =
      "The nozzle is inside the solid. Move it into open air.";
    return;
  }
  if (probes.length >= 12) {
    $("status").textContent = "All 12 nozzles are in use. Remove one first.";
    return;
  }
  probes.push([x, y]);
  draw();
  const route = trace(field, x, y);
  if (route.length > 1) {
    const marker = Studio.svg("circle", {
      r: 5,
      fill: "#ffd779",
      stroke: "#744625",
      "stroke-width": 1.5,
      "data-smoke": "moving",
    });
    svg.append(marker);
    let start = null;
    function flow(now) {
      if (!marker.isConnected) return;
      start ??= now;
      const progress = Math.min(1, (now - start) / 2200),
        at = progress * (route.length - 1);
      const n = Math.floor(at),
        a = route[n],
        b = route[Math.min(n + 1, route.length - 1)],
        f = at - n;
      marker.setAttribute("cx", a[0] + (b[0] - a[0]) * f);
      marker.setAttribute("cy", a[1] + (b[1] - a[1]) * f);
      if (progress < 1) requestAnimationFrame(flow);
      else marker.remove();
    }
    Studio.showScene(svg);
    requestAnimationFrame(flow);
  }
  $("status").textContent =
    "Filament released at " + Math.round(x) + ", " + Math.round(y) + ".";
}
function setProfile(points) {
  if (!validate(points)) {
    $("status").textContent =
      "Use 3–120 points, a simple outline and an area of at least 260 square units. Keep X in 45–590 and Y in 25–325.";
    draw();
    return;
  }
  poly = points;
  angle = 0;
  drawing = false;
  $("shape").selectedIndex = -1;
  $("status").textContent = "Custom test article fitted.";
  sync();
}
$("release").onclick = () =>
  release($("px").valueAsNumber, $("py").valueAsNumber);
$("undo").onclick = () => {
  probes.pop();
  draw();
  $("status").textContent = "Custom filament count: " + probes.length + ".";
};
$("apply").onclick = () =>
  setProfile(
    $("vertices")
      .value.trim()
      .split(/\s+/)
      .map((pair) => pair.split(",").map(Number)),
  );
$("sketch").onclick = () => {
  drawing = !drawing;
  stroke = null;
  $("sketch").setAttribute("aria-pressed", String(drawing));
  $("status").textContent = drawing
    ? "Press and trace a closed profile, then release."
    : "Tap to release a filament.";
  draw();
};
svg.onpointerdown = (e) => {
  const p = position(e, svg);
  if (!drawing) {
    release(p.x, p.y);
    return;
  }
  stroke = [[p.x, p.y]];
  svg.setPointerCapture(e.pointerId);
  draw();
};
svg.onpointermove = (e) => {
  if (!stroke) return;
  const p = position(e, svg),
    last = stroke.at(-1);
  if (stroke.length < 120 && Math.hypot(p.x - last[0], p.y - last[1]) > 5) {
    stroke.push([p.x, p.y]);
    draw();
  }
};
svg.onpointerup = () => {
  if (stroke) {
    const points = stroke;
    stroke = null;
    setProfile(points);
  }
};
svg.onpointercancel = () => {
  stroke = null;
  draw();
};
$("shape").onchange = (e) => {
  poly = shapes[e.target.value];
  angle = 0;
  drawing = false;
  sync();
};
$("angle").oninput = (e) => {
  const next = +e.target.value;
  const moved = rotate(poly, next);
  if (moved.some(([x, y]) => x < 8 || x > 632 || y < 8 || y > 344)) {
    e.target.value = angle;
    $("status").textContent = "This rotation would touch the chamber wall.";
    return;
  }
  angle = next;
  run();
};
$("restore").onclick = () => {
  poly = shapes.Airfoil;
  angle = 0;
  drawing = false;
  stroke = null;
  probes = [];
  $("shape").selectedIndex = 0;
  $("status").textContent = "Original chamber restored.";
  sync();
};
$("save").onclick = () => {
  const copy = svg.cloneNode(true);
  copy.querySelector("[data-smoke]")?.remove();
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  download(
    new Blob([new XMLSerializer().serializeToString(copy)], {
      type: "image/svg+xml",
    }),
    "wind-tunnel-plate.svg",
  );
};
sync();
