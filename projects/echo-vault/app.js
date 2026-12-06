const $ = Studio.el,
  colors = ["#fff6bc", "#ffae82", "#aed994", "#bcaaf7", "#89dce4"];
let source,
  listener,
  walls,
  active = "listener",
  audio = null,
  drag = false,
  arrivals;
const X = (x) => 50 + x * 45,
  Y = (y) => 38 + y * 46;
for (let i = 1; i <= 4; i++) {
  const label = document.createElement("label"),
    select = document.createElement("select");
  label.append(Model.names[i], select);
  select.id = "wall" + i;
  for (const m of Object.keys(Model.materials)) select.add(new Option(m, m));
  select.onchange = () => {
    walls[i - 1] = select.value;
    paint();
  };
  $("walls").append(label);
}
let pulseFrame = 0;
function paint() {
  cancelAnimationFrame(pulseFrame);
  const svg = $("exhibit"),
    trace = $("trace");
  svg.replaceChildren();
  trace.replaceChildren();
  const add = (target, tag, a, t) => target.append(Studio.svg(tag, a, t));
  add(svg, "rect", { width: 640, height: 375, fill: "#132e39", rx: 10 });
  for (let x = 0; x <= 12; x++)
    add(svg, "path", { d: `M${X(x)} 38v276`, stroke: "#234552" });
  for (let y = 0; y <= 6; y++)
    add(svg, "path", { d: `M50 ${Y(y)}h540`, stroke: "#234552" });
  add(svg, "rect", {
    x: 45,
    y: 33,
    width: 550,
    height: 286,
    fill: "none",
    stroke: "#85a5a6",
    "stroke-width": 5,
  });
  const tags = [
    [320, 23],
    [614, 182],
    [320, 341],
    [23, 182],
  ];
  tags.forEach(([x, y], i) =>
    add(
      svg,
      "text",
      {
        x,
        y,
        fill: colors[i + 1],
        "text-anchor": "middle",
        "font-family": "monospace",
        "font-size": 15,
      },
      Model.names[i + 1][0],
    ),
  );
  arrivals = Model.paths(source, listener, walls);
  for (const i of [1, 2, 3, 4, 0]) {
    const a = arrivals[i],
      points = [source, ...(a.bounce ? [a.bounce] : []), listener]
        .map(([x, y]) => X(x) + "," + Y(y))
        .join(" ");
    add(svg, "polyline", {
      points,
      fill: "none",
      stroke: colors[i],
      "stroke-width": i === 0 ? 3 : 2,
      "stroke-opacity": i ? Math.min(1, 0.34 + a.gain * 2) : 0.93,
      "stroke-dasharray": i ? "7 4" : "none",
    });
    if (a.bounce)
      add(svg, "circle", {
        cx: X(a.bounce[0]),
        cy: Y(a.bounce[1]),
        r: 4,
        fill: colors[i],
      });
  }
  for (const [id, p] of [
    ["source", source],
    ["listener", listener],
  ]) {
    const x = X(p[0]),
      y = Y(p[1]);
    add(svg, "circle", {
      cx: x,
      cy: y,
      r: active === id ? 16 : 12,
      fill: "#152b33",
      stroke: id === "source" ? colors[1] : colors[4],
      "stroke-width": 3,
    });
    add(
      svg,
      "text",
      {
        x,
        y: y + 4,
        "text-anchor": "middle",
        "font-family": "monospace",
        fill: "white",
        "font-size": 12,
      },
      id[0].toUpperCase(),
    );
  }
  add(trace, "rect", { width: 640, height: 92, fill: "#10252e", rx: 5 });
  for (let t = 0; t <= 75; t += 15) {
    const x = 20 + t * 8;
    add(trace, "path", { d: `M${x} 12v54`, stroke: "#34525d" });
    add(
      trace,
      "text",
      { x, y: 83, fill: "#bad0cd", "font-size": 12 },
      t + " ms",
    );
  }
  arrivals.forEach((a, i) => {
    const x = 20 + a.ms * 8;
    add(trace, "path", {
      d: `M${x} 66v-${Math.sqrt(a.gain) * 55}`,
      stroke: colors[i],
      "stroke-width": 3,
    });
  });
  const point = active === "source" ? source : listener;
  for (const [id, value] of [
    ["x", point[0]],
    ["y", point[1]],
  ]) {
    $(id).value = value;
    $(id + "m").value = value.toFixed(1) + " m";
  }
  $("source").setAttribute("aria-pressed", active === "source");
  $("listener").setAttribute("aria-pressed", active === "listener");
  $("readout").replaceChildren(
    ...arrivals.map((a, i) => {
      const s = document.createElement("span");
      s.style.setProperty("--tint", colors[i]);
      s.textContent = a.name + " " + a.ms.toFixed(1) + " ms";
      return s;
    }),
  );
}
function at(e) {
  const svg = $("exhibit"),
    p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.getScreenCTM().inverse(),
    );
  return [
    Math.max(0.5, Math.min(11.5, Math.round(((p.x - 50) / 45) * 10) / 10)),
    Math.max(0.5, Math.min(5.5, Math.round(((p.y - 38) / 46) * 10) / 10)),
  ];
}
function put(value) {
  if (active === "source") source = value;
  else listener = value;
  paint();
}
$("exhibit").onpointerdown = (e) => {
  const p = at(e);
  if (Math.hypot(p[0] - source[0], p[1] - source[1]) < 0.38) active = "source";
  else if (Math.hypot(p[0] - listener[0], p[1] - listener[1]) < 0.38)
    active = "listener";
  drag = true;
  $("exhibit").setPointerCapture(e.pointerId);
  put(p);
};
$("exhibit").onpointermove = (e) => {
  if (drag) put(at(e));
};
$("exhibit").onpointerup = $("exhibit").onpointercancel = () => {
  drag = false;
};
for (const name of ["source", "listener"])
  $(name).onclick = () => {
    active = name;
    paint();
  };
for (const id of ["x", "y"])
  $(id).oninput = () => put([Number($("x").value), Number($("y").value)]);
function showPulse() {
  cancelAnimationFrame(pulseFrame);
  $("rays-in-flight")?.remove();
  const layer = Studio.svg("g", {
    id: "rays-in-flight",
    "pointer-events": "none",
  });
  $("exhibit").append(layer);
  const routes = arrivals.map((arrival, i) => {
    const stops = [
      source,
      ...(arrival.bounce ? [arrival.bounce] : []),
      listener,
    ];
    const lengths = stops
      .slice(1)
      .map((p, j) => Math.hypot(p[0] - stops[j][0], p[1] - stops[j][1]));
    const dot = Studio.svg("circle", {
      r: 7,
      fill: colors[i],
      stroke: "#10232d",
      "stroke-width": 2,
    });
    layer.append(dot);
    return { stops, lengths, dot, distance: arrival.distance };
  });
  // Stretch the visual clock so that individual first reflections can be followed.
  let start = null;
  function tick(now) {
    start ??= now;
    const travelled = (now - start) / 105;
    let pending = false;
    for (const { stops, lengths, dot, distance } of routes) {
      let step = 0,
        local = Math.min(travelled, distance);
      while (step < lengths.length - 1 && local > lengths[step])
        local -= lengths[step++];
      const a = stops[step],
        b = stops[step + 1],
        fraction = lengths[step] ? local / lengths[step] : 1;
      dot.setAttribute("cx", X(a[0] + (b[0] - a[0]) * fraction));
      dot.setAttribute("cy", Y(a[1] + (b[1] - a[1]) * fraction));
      dot.setAttribute(
        "opacity",
        Math.max(0, 1 - Math.max(0, travelled - distance) / 3),
      );
      if (travelled < distance + 3) pending = true;
    }
    if (pending) pulseFrame = requestAnimationFrame(tick);
    else layer.remove();
  }
  Studio.showScene($("exhibit"));
  pulseFrame = requestAnimationFrame(tick);
}
$("ping").onclick = async () => {
  showPulse();
  try {
    audio ??= new AudioContext();
    await audio.resume();
    const now = audio.currentTime + 0.025;
    for (const a of arrivals) {
      const osc = audio.createOscillator(),
        gain = audio.createGain(),
        pan = audio.createStereoPanner();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1160, now);
      pan.pan.value = a.pan * 0.8;
      const t = now + a.ms / 1000;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(a.gain * 0.3, t + 0.0015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.021);
      osc.connect(gain);
      gain.connect(pan);
      pan.connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.025);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
        pan.disconnect();
      };
    }
    Studio.status(
      "Click sent. The moving dots replay each sound path in slow motion.",
    );
  } catch {
    Studio.status("Audio is unavailable. The arrival plot is still active.");
  }
};
$("save").onclick = () =>
  Studio.download("echo-vault-arrivals.csv", Model.csv(arrivals), "text/csv");
function reset() {
  source = [2, 2];
  listener = [8, 3];
  active = "listener";
  walls = ["Tile", "Timber", "Curtain", "Tile"];
  walls.forEach((m, i) => ($("wall" + (i + 1)).value = m));
  paint();
  Studio.status("Room restored.");
}
$("reset").onclick = reset;
reset();
