const { g, el, path, rect, dot, label, gradient, seed, reading } = Nature;
let pins,
  joints,
  mode,
  active,
  ghost,
  frame,
  drag = false;
function draw() {
  rect(0, 0, 1000, 600, gradient(0, 600, "#102d35", "#123e47"));
  label("TENSION FRAME", 36, 46, "#d4e9df", 23);
  label("FIVE-EDGE NETWORK", 950, 45, "#a0c6c1", 16, "right");
  rect(36, 74, 758, 440, "#678783");
  rect(46, 84, 738, 420, "#12353b");
  rect(54, 92, 722, 404, gradient(92, 404, "#153d44", "#164954"));
  for (let i = 0; i < 62; i++) {
    dot(
      62 + seed(i) * 705,
      98 + seed(i + 667) * 388,
      seed(i + 861) * 2.8 + 0.6,
      null,
      "#70b3ae42",
      1,
    );
  }
  const ctr = joints.map((p) => p.slice());
  const pr = Model.pairs[mode];
  pr.forEach((v, i) => {
    path([pins[v[0]], ctr[i], pins[v[1]]], i ? "#97b3ef15" : "#90d9bd18");
  });
  if (ghost) {
    g.setLineDash([6, 7]);
    ghost.edges.forEach(([a, b]) => path([a, b], null, "#f5e1b5b3", 1.5));
    g.setLineDash([]);
  }
  Model.edges(pins, joints, mode).forEach(([a, b], i) => {
    const gr = g.createLinearGradient(a[0], a[1], b[0] + 0.001, b[1] + 0.001);
    gr.addColorStop(0, "#a0d8c8");
    gr.addColorStop(0.33, "#d7aede");
    gr.addColorStop(0.63, "#9ed0e9");
    gr.addColorStop(1, "#e8e5a9");
    path([a, b], null, "#63c2bf35", 10);
    path([a, b], null, gr, 4);
    path(
      [
        [a[0], a[1] - 1],
        [b[0], b[1] - 1],
      ],
      null,
      "#f1ffff8f",
      1,
    );
  });
  joints.forEach((p) => dot(...p, 5, "#f6fff4", "#a1cac4", 2));
  pins.forEach(([x, y], i) => {
    if (i === active) dot(x, y, 21, null, "#f8eab9", 2);
    dot(x + 2, y + 4, 11, "#062b34");
    dot(x, y, 10, "#bf9c5c", "#f6d79a", 2);
    dot(x - 2, y - 3, 3, "#f3d9a2");
    label("ABCD"[i], x + 16, y - 10, "#ffeac9", 18);
  });
  rect(820, 89, 145, 410, "#204e55");
  label("LENGTH", 837, 129, "#bed5ce", 16);
  const len = Model.length(pins, joints, mode);
  label(len.toFixed(0), 837, 173, "#fff1c8", 34);
  label("units", 838, 194, "#bed5ce", 13);
  label("TRACE", 837, 251, "#bed5ce", 16);
  label(ghost ? ghost.length.toFixed(0) : "—", 837, 288, "#e4d7b1", 26);
  label("PAIRING", 837, 354, "#bed5ce", 16);
  const name = pr.map((v) => v.map((i) => "ABCD"[i]).join("")).join(" / ");
  label(name, 837, 387, "#fff1c8", 16);
  label("ACTIVE PIN   " + "ABCD"[active], 39, 559, "#d9e7d4", 17);
  label("Film length   " + len.toFixed(1), 492, 559, "#b5d7cf", 17);
  reading(
    "Pin " +
      "ABCD"[active] +
      " · " +
      name +
      " · length " +
      len.toFixed(1) +
      (ghost ? " · traced " + ghost.length.toFixed(1) : ""),
  );
}
function stop() {
  cancelAnimationFrame(frame);
}
function relax() {
  stop();
  let count = 0;
  function tick() {
    const before = joints;
    joints = Model.step(pins, joints, mode);
    count++;
    draw();
    if (
      count < 280 &&
      Math.max(...joints.map((v, i) => Model.dist(v, before[i]))) > 0.006
    )
      frame = requestAnimationFrame(tick);
  }
  tick();
}
function moveTo(x, y) {
  pins[active] = [Nature.clamp(x, 72, 755), Nature.clamp(y, 108, 479)];
}
function nudge(dx, dy) {
  moveTo(pins[active][0] + dx, pins[active][1] + dy);
  relax();
  draw();
}
function reset() {
  stop();
  pins = Model.start.map((v) => [...v]);
  mode = 0;
  active = 0;
  joints = Model.initial(pins, mode);
  for (let i = 0; i < 30; i++) joints = Model.step(pins, joints, mode);
  ghost = null;
  el("pin").value = 0;
  el("pair").value = 0;
}
el("pair").onchange = () => {
  mode = Number(el("pair").value);
  joints = Model.initial(pins, mode);
  relax();
};
el("pin").onchange = () => {
  active = Number(el("pin").value);
  draw();
};
el("relax").onclick = () => {
  joints = Model.initial(pins, mode);
  Studio.showScene(Nature.canvas);
  relax();
};
el("retain").onclick = () => {
  ghost = {
    edges: Model.edges(pins, joints, mode).map((e) => e.map((v) => v.slice())),
    length: Model.length(pins, joints, mode),
  };
  draw();
  Studio.status("Current film traced on glass.");
};
const dirs = { left: [-15, 0], up: [0, -15], down: [0, 15], right: [15, 0] };
Object.entries(dirs).forEach(([id, d]) => (el(id).onclick = () => nudge(...d)));
Nature.bind(draw, reset, "soap-junction", {
  down(x, y) {
    const ds = pins.map((p) => Model.dist(p, [x, y]));
    active = ds.indexOf(Math.min(...ds));
    drag = Math.min(...ds) < 47;
    el("pin").value = active;
    if (drag) stop();
  },
  move(x, y) {
    if (drag) moveTo(x, y);
  },
  up() {
    if (drag) relax();
    drag = false;
  },
  key(k) {
    if (/^[1-4]$/.test(k)) {
      active = Number(k) - 1;
      el("pin").value = active;
      return true;
    }
    const d = dirs[k.replace(/^Arrow/, "").toLowerCase()];
    if (d) {
      nudge(...d);
      return true;
    }
  },
});
