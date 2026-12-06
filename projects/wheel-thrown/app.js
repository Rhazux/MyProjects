const $ = Studio.el;
const svg = Studio.svg;
const stage = $("surface"),
  cx = 300;
const palettes = {
  amber: ["#50291d", "#b5653d", "#edac70", "#975035", "#472b26"],
  jade: ["#183f41", "#568477", "#b5c89b", "#749482", "#25464c"],
  plum: ["#40263e", "#8f506a", "#d89499", "#79445d", "#38233b"],
};
let shape = [...Wheel.forms.jar],
  active = 2,
  angle = 0,
  spinning = false,
  frame = 0,
  animation = 0,
  dragging = false;
Wheel.names.forEach((name, i) => $("station").add(new Option(name, i)));
function vesselMarkup() {
  const c = palettes[$("glaze").value],
    left = [],
    right = [],
    lines = [],
    specks = [];
  for (let i = 0; i <= 120; i++) {
    const t = i / 120,
      r = Wheel.radiusAt(shape, t),
      y = Wheel.floor - Wheel.height * t;
    left.push((cx - r).toFixed(2) + "," + y.toFixed(2));
    right.unshift((cx + r).toFixed(2) + "," + y.toFixed(2));
    if (i > 2 && i % 3 === 0)
      lines.push(
        '<path d="M' +
          (cx - r) +
          " " +
          y +
          " Q" +
          cx +
          " " +
          (y + 17) +
          " " +
          (cx + r) +
          " " +
          y +
          '"/>',
      );
    for (let n = 0; n < 3; n++) {
      const a = i * 11.7 + n * 2.13 + angle;
      if (Math.cos(a) > 0.12 && i % 3 === 1)
        specks.push(
          '<circle cx="' +
            (cx + Math.sin(a) * r * 0.95) +
            '" cy="' +
            (y + Math.cos(a) * 7) +
            '" r="' +
            (1 + (i % 5) * 0.24) +
            '"/>',
        );
    }
  }
  const y = Wheel.floor - Wheel.height,
    rim = shape[6];
  return (
    '<defs><linearGradient id="clay">' +
    c
      .map(
        (v, i) =>
          '<stop offset="' +
          [0, 0.21, 0.42, 0.76, 1][i] +
          '" stop-color="' +
          v +
          '"/>',
      )
      .join("") +
    "</linearGradient></defs>" +
    '<path d="M' +
    left.join(" L") +
    " L" +
    right.join(" L") +
    " Q" +
    cx +
    " " +
    (Wheel.floor + 15) +
    " " +
    left[0] +
    'Z" fill="url(#clay)"/>' +
    '<g fill="none" stroke="' +
    c[0] +
    '" opacity=".22" stroke-width="1.5">' +
    lines.join("") +
    "</g>" +
    '<g fill="' +
    c[0] +
    '" opacity=".45">' +
    specks.join("") +
    '</g><ellipse cx="' +
    cx +
    '" cy="' +
    y +
    '" rx="' +
    rim +
    '" ry="9" fill="' +
    c[2] +
    '"/><ellipse cx="' +
    cx +
    '" cy="' +
    y +
    '" rx="' +
    (rim - 5) +
    '" ry="5.8" fill="' +
    c[0] +
    '"/>'
  );
}
function draw() {
  stage.innerHTML =
    '<defs><radialGradient id="wall"><stop stop-color="#886947"/><stop offset="1" stop-color="#302f28"/></radialGradient></defs><rect width="640" height="480" fill="url(#wall)"/><path d="M0 375 Q320 335 640 370V480H0Z" fill="#604e39"/><ellipse cx="300" cy="405" rx="195" ry="26" fill="#392f27"/><path d="M100 370 Q300 416 500 370v19q-200 54-400 0Z" fill="#736b5b"/><ellipse cx="300" cy="369" rx="200" ry="35" fill="#b9ac8e"/><g fill="none" stroke="#847862">' +
    [180, 150, 120]
      .map(
        (r) => '<ellipse cx="300" cy="369" rx="' + r + '" ry="' + r / 6 + '"/>',
      )
      .join("") +
    "</g>" +
    vesselMarkup();
  shape.forEach((r, i) => {
    const y = Wheel.floor - i * Wheel.step;
    stage.append(
      svg("circle", {
        cx: cx + r,
        cy: y,
        r: i === active ? 7 : 4,
        fill: i === active ? "#ffe38b" : "#eec278",
        stroke: "#493525",
        "stroke-width": 2,
      }),
    );
  });
  $("station").value = active;
  $("radius").value = shape[active];
  $("measure").textContent = shape[active] + " mm";
  $("volume").textContent =
    Wheel.volume(shape).toFixed(2) + " L estimated inner volume";
}
function point(e) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    stage.getScreenCTM().inverse(),
  );
  return p;
}
function pull(e) {
  const p = point(e);
  shape = Wheel.change(shape, active, Math.abs(p.x - cx));
  draw();
}
stage.onpointerdown = (e) => {
  const p = point(e);
  active = Math.max(
    0,
    Math.min(6, Math.round((Wheel.floor - p.y) / Wheel.step)),
  );
  dragging = true;
  stage.setPointerCapture(e.pointerId);
  pull(e);
};
stage.onpointermove = (e) => {
  if (dragging) pull(e);
};
stage.onpointerup = stage.onpointercancel = () => {
  dragging = false;
};
$("station").onchange = () => {
  active = Number($("station").value);
  draw();
};
$("radius").oninput = () => {
  shape = Wheel.change(shape, active, Number($("radius").value));
  draw();
};
function restore() {
  shape = [...Wheel.forms[$("form").value]];
  draw();
  Studio.status("Restored the selected clay form.");
}
$("form").onchange = $("reset").onclick = restore;
$("glaze").onchange = draw;
function rotate(time) {
  if (time - frame > 70) {
    angle += 0.17;
    draw();
    frame = time;
  }
  if (spinning) animation = requestAnimationFrame(rotate);
}
$("turn").onclick = () => {
  spinning = !spinning;
  $("turn").textContent = spinning ? "Stop wheel" : "Turn wheel";
  cancelAnimationFrame(animation);
  if (spinning) {
    Studio.showScene(stage);
    animation = requestAnimationFrame(rotate);
  }
};
$("save").onclick = () => {
  Studio.download(
    "wheel-thrown-vessel.svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="130 78 340 300"><title>Wheel-thrown vessel</title>' +
      vesselMarkup() +
      "</svg>",
    "image/svg+xml",
  );
  Studio.status("Vessel drawing downloaded.");
};
draw();
