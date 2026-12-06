const $ = Studio.el;
const stage = $("stage");
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
function at(event) {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    stage.getScreenCTM().inverse(),
  );
  return { x: clamp(point.x, 0, 800), y: clamp(point.y, 0, 440) };
}
function bind(id, fn) {
  $(id).addEventListener("click", fn);
}

const options = () => ({
  fold: $("fold").value,
  trim: +$("trim").value,
  speed: +$("power").value,
  angle: +$("angle").value,
});
const colours = ["#ae4436", "#175e6b", "#784d88"];
let flights = [],
  draft = [],
  start = null,
  active = null,
  frame = 0;
const origin = { x: 66, y: 337 },
  sx = (x) => origin.x + 14 * x,
  sy = (y) => origin.y - 20 * y;
const line = (points) =>
  points.map((p) => sx(p.x).toFixed(1) + "," + sy(p.y).toFixed(1)).join(" ");
function scenery() {
  const cloud = (x, y, k) =>
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    k +
    ')" fill="#fff9dc" opacity=".8"><path d="M0 10Q4 0 14 4Q22 -11 35 0Q52 -4 57 10Z"/></g>';
  const tree = (x, y, k) =>
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    k +
    ')"><path d="M0 0v-24" stroke="#455d48" stroke-width="4"/><path d="M-16 -23q-6-12 5-18q5-20 18-11q14 1 11 15q12 18-11 20Z" fill="#778c64"/><circle cx="-4" cy="-35" r="3" fill="#c86545"/></g>';
  return (
    `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#83bdc5"/><stop offset="1" stop-color="#f8deb4"/></linearGradient><pattern id="field" width="12" height="9" patternUnits="userSpaceOnUse"><path d="M0 9l8-6" stroke="#d4cda5" stroke-width="1"/></pattern></defs><rect width="800" height="440" fill="url(#sky)"/><circle cx="613" cy="76" r="44" fill="#fff0b5"/>` +
    cloud(94, 103, 1.3) +
    cloud(320, 61, 1) +
    cloud(510, 130, 0.7) +
    '<path d="M0 277Q120 235 220 272T390 267Q524 211 690 259T800 244V440H0Z" fill="#a5b395"/><path d="M0 306Q150 276 280 300T490 297Q660 256 800 281V440H0Z" fill="#7e9c85"/>' +
    Array.from({ length: 16 }, (_, i) =>
      tree(i * 57 - 14, 315 + 9 * Math.sin(i), 0.5 + (i % 3) * 0.1),
    ).join("") +
    '<path d="M0 337Q250 325 415 337T800 323V440H0Z" fill="#ded3ab"/><rect y="340" width="800" height="100" fill="url(#field)"/>' +
    '<g transform="translate(676 0)"><path d="M0 315v-72" stroke="#726b55" stroke-width="2"/><path d="M0 245q16 0 39 13l-2 4Q16 256 0 257Z" fill="#ebe5c7" stroke="#967963"/><path d="M2 246l6 1-1 10-6-1Zm13 3 6 2-1 8-7-2Zm13 4 5 2-1 6-5-2Z" fill="#c77757"/></g>' +
    [14, 22]
      .map(
        (d) =>
          '<path d="M' +
          sx(d) +
          ' 337v-38l23 5-23 7" fill="#b84c37" stroke="#784b36" stroke-width="2"/>',
      )
      .join("") +
    '<path d="M24 339h81l-13-12H38Z" fill="#776d52"/><path d="M62 329v-42m9 42v-42" stroke="#695f4a" stroke-width="3"/>' +
    Array.from(
      { length: 10 },
      (_, i) =>
        '<path d="M' +
        sx(i * 5) +
        ' 365v7" stroke="#766f54"/><text x="' +
        sx(i * 5) +
        '" y="389" text-anchor="middle" fill="#514e3f" font-size="12">' +
        i * 5 +
        " m</text>",
    ).join("")
  );
}
const backdrop = scenery();
function plane(x, y, angle) {
  const designs = {
    glider: ["M-27-13L27 0-22 11-13 2Z", "M-27-13L-13 2 27 0-17 5l-5 6"],
    dart: ["M-27-7L32 0-24 7-16 1Z", "M-27-7L-16 1 32 0-20 3l-4 4"],
    swept: ["M-26-17L26 0-26 15-12 1Z", "M-26-17L-12 1 26 0-22 10l-4 5"],
  };
  const [outline, crease] = designs[$("fold").value];
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="${outline}" fill="#faf6dc" stroke="#384c4a" stroke-width="1.8"/>
    <path d="${crease}" fill="#a6c4b8" stroke="#526762" stroke-width="1.2"/>
  </g>`;
}
function draw() {
  const state = active
    ? active.points[Math.min(active.index, active.points.length - 1)]
    : draft[0];
  const before =
    active && active.index ? active.points[active.index - 1] : null;
  const angle = before
    ? (Math.atan2(sy(state.y) - sy(before.y), sx(state.x) - sx(before.x)) *
        180) /
      Math.PI
    : -options().angle;
  stage.innerHTML =
    backdrop +
    flights
      .map(
        (f) =>
          '<polyline points="' +
          line(f.points) +
          '" fill="none" stroke="' +
          f.colour +
          '" stroke-width="2.3" opacity=".78"/>',
      )
      .join("") +
    '<polyline points="' +
    line(draft) +
    '" fill="none" stroke="#344d55" stroke-dasharray="4 6" opacity=".7"/>' +
    (active
      ? '<polyline points="' +
        line(active.points.slice(0, active.index + 1)) +
        '" fill="none" stroke="' +
        active.colour +
        '" stroke-width="3"/>'
      : "") +
    plane(sx(state.x), sy(state.y), angle);
}
function refresh() {
  draft = Glider.simulate(options());
  $("trimOut").value = $("trim").value + "°";
  $("angleOut").value = $("angle").value + "°";
  $("powerOut").value = $("power").value + " m/s";
  $("detail").textContent = "Grove · 14–22 m";
  $("finish").disabled = !active;
  $("export").disabled = !flights.length;
  draw();
}
function land() {
  if (!active) return;
  cancelAnimationFrame(frame);
  const end = active.points.at(-1),
    range = end.x.toFixed(2);
  flights.push(active);
  if (flights.length > 3) flights.shift();
  active = null;
  $("readout").value =
    range +
    " m · " +
    (end.x >= 14 && end.x <= 22 ? "Grove landing" : "Field landing");
  $("log").textContent = flights
    .map((f) => f.fold + " · " + f.points.at(-1).x.toFixed(2) + " m")
    .join("  /  ");
  Studio.status(
    "Flight logged. Change the fold or release angle to compare paths.",
  );
  refresh();
}
function launch() {
  if (active) land();
  const o = options();
  active = {
    points: Glider.simulate(o),
    index: 0,
    colour:
      colours[
        (flights.length ? colours.indexOf(flights.at(-1).colour) + 1 : 0) % 3
      ],
    fold: o.fold,
  };
  const since = performance.now();
  function animate(now) {
    active.index = Math.min(
      active.points.length - 1,
      Math.floor((now - since) / 18),
    );
    if (active.index === active.points.length - 1) {
      land();
      return;
    }
    draw();
    frame = requestAnimationFrame(animate);
  }
  $("finish").disabled = false;
  $("readout").value = "In flight";
  frame = requestAnimationFrame(animate);
}
stage.onpointerdown = (e) => {
  start = at(e);
  stage.setPointerCapture(e.pointerId);
};
stage.onpointermove = (e) => {
  if (!start) return;
  const p = at(e),
    dx = start.x - p.x,
    up = p.y - start.y;
  $("angle").value = String(
    Math.round(clamp((Math.atan2(up, Math.max(1, dx)) * 180) / Math.PI, 0, 60)),
  );
  $("power").value = String(Math.round(clamp(Math.hypot(dx, up) / 12, 4, 16)));
  refresh();
};
stage.onpointerup = (e) => {
  if (!start) return;
  const p = at(e),
    dist = Math.hypot(p.x - start.x, p.y - start.y);
  start = null;
  if (dist > 8) launch();
};
stage.onpointercancel = () => {
  start = null;
};
for (const id of ["fold", "trim", "angle", "power"]) $(id).oninput = refresh;
bind("throw", launch);
bind("finish", land);
bind("export", () =>
  Studio.download(
    "glider-post-flight.csv",
    Glider.csv(flights.at(-1).points),
    "text/csv",
  ),
);
function reset() {
  cancelAnimationFrame(frame);
  active = null;
  flights = [];
  start = null;
  $("fold").value = "glider";
  $("trim").value = 0;
  $("angle").value = 19;
  $("power").value = 10;
  $("log").textContent = "Flight log is ready.";
  $("readout").value = "On the post";
  Studio.status("Pull back and down anywhere in the sky, then release.");
  refresh();
}
bind("reset", reset);
reset();
