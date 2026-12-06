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

const roostNames = { east: "Reed haven", west: "Alder island" };
let birds,
  lantern,
  clock,
  mode,
  which,
  frame = 0,
  running = false,
  previous = 0,
  remainder = 0;
function reeds(x, y, r) {
  const blades = Array.from({ length: 39 }, (_, i) => {
    const a = i * 2.399,
      dist = Math.sqrt((i + 0.5) / 39) * r,
      xx = Math.cos(a) * dist,
      yy = Math.sin(a) * dist * 0.77;
    return (
      '<path d="M' +
      xx +
      " " +
      yy +
      'q-6-4-7-13m7 13q1-9 5-15" stroke="' +
      (i % 3 ? "#738378" : "#879a83") +
      '" fill="none" stroke-width="2"/>'
    );
  }).join("");
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ')"><ellipse rx="' +
    (r + 9) +
    '" ry="' +
    (r + 3) +
    '" fill="none" stroke="#718989" opacity=".7"/><ellipse rx="' +
    r +
    '" ry="' +
    r +
    '" fill="#405855"/>' +
    blades +
    "</g>"
  );
}
const water = Array.from({ length: 95 }, (_, i) => {
  const x = (i * 173) % 801,
    y = (i * 67) % 441;
  return (
    '<path d="M' +
    x +
    " " +
    y +
    'q7 -3 15 0t15 0" fill="none" stroke="#89a1a0" opacity="' +
    (0.1 + (i % 4) * 0.045) +
    '"/>'
  );
}).join("");
function render() {
  const goal = Flock.roosts[which];
  const rightLight = mode === "call" ? "#ffd397" : "#f59982";
  const shapes = birds
    .map((b) => {
      const angle = (Math.atan2(b.vy, b.vx) * 180) / Math.PI,
        wing = 4 + 2 * Math.sin(clock * 8 + b.id);
      return (
        '<g data-bird="' +
        b.id +
        '" data-settled="' +
        b.home +
        '" transform="translate(' +
        b.x.toFixed(1) +
        " " +
        b.y.toFixed(1) +
        ") rotate(" +
        angle.toFixed(1) +
        ')"><path d="M-7 0Q-2-' +
        wing +
        ' 3 0q1 2 6 1-5 3-10 1l-6 2Z" fill="' +
        (b.home ? "#9fb5a6" : "#faebcb") +
        '" stroke="#364b50" stroke-width="1"/><circle cx="7" cy="0" r="1" fill="#e7ac70"/></g>'
      );
    })
    .join("");
  const roost = Object.entries(Flock.roosts)
    .map(
      ([id, r]) =>
        '<g transform="translate(' +
        r.x +
        " " +
        r.y +
        ')"><circle r="45" fill="' +
        (id === which ? "#c3ab74" : "#63918b") +
        '" fill-opacity=".14" stroke="' +
        (id === which ? "#e1ba76" : "#779b98") +
        '" stroke-dasharray="4 6" stroke-width="2"/><path d="M-14 3q14 11 28 0M-12 9q12 8 24 0" stroke="#d3ba88" fill="none"/><text y="-52" text-anchor="middle" fill="#ecd7ad" font-size="12">' +
        roostNames[id] +
        "</text></g>",
    )
    .join("");
  stage.innerHTML =
    '<defs><linearGradient id="tide" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#455967"/><stop offset=".5" stop-color="#344e5a"/><stop offset="1" stop-color="#223e4c"/></linearGradient><radialGradient id="halo"><stop stop-color="' +
    rightLight +
    '" stop-opacity=".33"/><stop offset="1" stop-color="' +
    rightLight +
    '" stop-opacity=".02"/></radialGradient></defs><rect width="800" height="440" fill="url(#tide)"/>' +
    water +
    '<path d="M0 413q80-37 153-7t154 17t186-5t153 6t154-20v36H0Z" fill="#253c3c"/>' +
    Flock.islands.map((o) => reeds(o.x, o.y, o.r)).join("") +
    roost +
    '<circle cx="' +
    lantern.x +
    '" cy="' +
    lantern.y +
    '" r="204" fill="url(#halo)"/><circle cx="' +
    lantern.x +
    '" cy="' +
    lantern.y +
    '" r="204" fill="none" stroke="' +
    rightLight +
    '" stroke-opacity=".23" stroke-dasharray="3 11"/>' +
    shapes +
    '<g transform="translate(' +
    lantern.x +
    " " +
    lantern.y +
    ')"><path d="M-4-8q0-12 8 0" fill="none" stroke="#f7dfb4" stroke-width="2"/><path d="M-6-7h12l-2 12h-8Z" fill="' +
    rightLight +
    '" stroke="#685445" stroke-width="1.5"/><path d="M-6 6h12" stroke="#efd8af" stroke-width="3"/></g>';
  const settled = birds.filter((b) => b.home).length;
  $("readout").value = settled + " / " + birds.length + " roosted";
  $("detail").textContent =
    roostNames[which] + " · " + Math.floor(clock) + " s";
  $("run").textContent = running ? "Pause patrol" : "Start patrol";
  $("call").setAttribute("aria-pressed", mode === "call");
  $("drive").setAttribute("aria-pressed", mode === "drive");
  if (settled === birds.length) {
    stop();
    $("run").textContent = "Patrol complete";
    $("run").disabled = true;
    $("step").disabled = true;
    Studio.status("Every bird has settled in " + roostNames[which] + ".");
  }
}
function advance(ticks) {
  for (let i = 0; i < ticks; i++) {
    birds = Flock.tick(birds, lantern, mode, which, clock);
    clock += 1 / 30;
  }
}
function animate(now) {
  if (!running) return;
  remainder += Math.max(0, Math.min(0.1, (now - previous) / 1000));
  previous = now;
  const n = Math.floor(remainder * 30);
  if (n) {
    remainder -= n / 30;
    advance(n);
    render();
  }
  if (running) frame = requestAnimationFrame(animate);
}
function stop() {
  running = false;
  cancelAnimationFrame(frame);
}
function reset() {
  stop();
  birds = Flock.initial();
  lantern = { x: 280, y: 287 };
  clock = 0;
  mode = "call";
  which = $("roost").value;
  $("run").disabled = false;
  $("step").disabled = false;
  Studio.status("The flock is waiting by the south bank.");
  render();
}
function move(x, y) {
  lantern = { x: clamp(x, 12, 788), y: clamp(y, 12, 428) };
  render();
}
function setMode(m) {
  mode = m;
  render();
  Studio.status(
    mode === "call"
      ? "Birds inside the circle approach the lantern."
      : "Birds inside the circle move away.",
  );
}
stage.onpointerdown = (e) => {
  stage.setPointerCapture(e.pointerId);
  const p = at(e);
  move(p.x, p.y);
};
stage.onpointermove = (e) => {
  if (stage.hasPointerCapture(e.pointerId)) {
    const p = at(e);
    move(p.x, p.y);
  }
};
const directions = {
  north: [0, -22],
  south: [0, 22],
  west: [-22, 0],
  east: [22, 0],
};
for (const [id, d] of Object.entries(directions))
  bind(id, () => move(lantern.x + d[0], lantern.y + d[1]));
stage.onkeydown = (e) => {
  const dir = {
    ArrowUp: "north",
    ArrowDown: "south",
    ArrowLeft: "west",
    ArrowRight: "east",
  }[e.key];
  if (dir) {
    e.preventDefault();
    const d = directions[dir];
    move(lantern.x + d[0], lantern.y + d[1]);
  }
};
bind("call", () => setMode("call"));
bind("drive", () => setMode("drive"));
bind("step", () => {
  stop();
  advance(30);
  render();
});
bind("run", () => {
  if (running) stop();
  else {
    Studio.showScene(stage);
    running = true;
    previous = performance.now();
    remainder = 0;
    frame = requestAnimationFrame(animate);
  }
  render();
});
$("roost").onchange = reset;
bind("reset", reset);
bind("export", () =>
  Studio.download(
    "flock-window-census.csv",
    "bird,x,y,roosted,destination\n" +
      birds
        .map((b) =>
          [b.id, b.x.toFixed(2), b.y.toFixed(2), b.home, which].join(","),
        )
        .join("\n"),
    "text/csv",
  ),
);
reset();
