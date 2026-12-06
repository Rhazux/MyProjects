const $ = World.get,
  stage = $("exhibit"),
  a = World.add,
  ride = World.animator();
let pylons,
  selected = 1,
  slack = 16,
  profile,
  current,
  anchors,
  riding = false,
  direction = 1,
  drag = null;
const ranges = [
  [118, 285],
  [315, 467],
  [497, 642],
];
function landscape() {
  stage.innerHTML =
    '<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8ec1cb"/><stop offset="1" stop-color="#f8e4ba"/></linearGradient></defs>';
  a(stage, "rect", { width: 760, height: 420, fill: "url(#sky)" });
  a(stage, "circle", { cx: 594, cy: 68, r: 35, fill: "#f8dfad" });
  for (const [d, c] of [
    [
      "M0 166l66-69 45 37 77-100 100 118 63-71 54 46 86-109 104 116 56-55 109 88V420H0Z",
      "#89a8aa",
    ],
    [
      "M0 182l79-58 72 48 77-70 82 66 64-34 60 41 82-66 87 59 59-42 118 61V420H0Z",
      "#64868a",
    ],
  ])
    a(stage, "path", { d, fill: c });
  a(stage, "path", {
    d: "M143 91l45-57 43 50-26-12-14 9-10-13ZM443 87l48-69 52 59-32-14-12 9-13-16Z",
    fill: "#e6ebdf",
  });
  const soil =
    "M" + Model.terrain.map((p) => p.join(",")).join(" L") + " V420 H0Z";
  a(stage, "path", { d: soil, fill: "#87916f" });
  a(stage, "path", {
    d: "M0 306Q125 255 227 348T433 309Q578 347 760 278V420H0Z",
    fill: "#637965",
  });
  for (let i = 0; i < 60; i++) {
    const x = i * 13 + 3,
      y = Model.ground(x) + 4 + ((i * 19) % 89),
      s = 0.45 + (i % 4) * 0.11;
    a(stage, "path", {
      d: "M0 4v-34m-10 23 10-17 10 17m-18-8 8-14 8 14",
      transform: `translate(${x} ${y}) scale(${s})`,
      fill: "#425e52",
      stroke: "#425e52",
      "stroke-width": 2,
    });
  }
  for (const [i, p] of anchors.entries()) {
    const base = Model.ground(p.x),
      station = i === 0 || i === anchors.length - 1;
    a(stage, "path", {
      d: `M${p.x - 9} ${base} L${p.x - 2} ${p.y + 3} H${p.x + 2} L${p.x + 9} ${base} M${p.x - 6} ${base - 17}l12 -12 -10 -12 7 -10`,
      fill: "none",
      stroke: "#3b4e4b",
      "stroke-width": 3,
    });
    a(stage, "rect", {
      x: p.x - 12,
      y: p.y - 2,
      width: 24,
      height: 6,
      rx: 2,
      fill: "#344b48",
    });
    if (station) {
      a(stage, "path", {
        d: `M${p.x - 29} ${base - 5}v-24 l29-11 30 11v24Z`,
        fill: "#bd7855",
        stroke: "#59493c",
        "stroke-width": 2,
      });
      a(stage, "rect", {
        x: p.x - 15,
        y: base - 22,
        width: 29,
        height: 10,
        fill: "#d6dfcd",
      });
    } else {
      a(stage, "circle", {
        "data-head": i - 1,
        cx: p.x,
        cy: p.y,
        r: i - 1 === selected ? 10 : 7,
        fill: "#ffcc73",
        stroke: "#533b31",
        "stroke-width": 2,
      });
    }
  }
  const points = profile
    .filter((_, i) => i % 3 === 0 || i === profile.length - 1)
    .map((p) => p.x + "," + p.y.toFixed(2))
    .join(" ");
  a(stage, "polyline", {
    points,
    stroke: "#283f43",
    "stroke-width": 3,
    fill: "none",
  });
}
function cabin(x) {
  const p = Model.sample(anchors, slack, x);
  let g = $("cabin");
  if (!g) {
    g = a(stage, "g", { id: "cabin" });
    g.innerHTML =
      '<path d="M0 0v12l-8 4h16l-8-4" fill="none" stroke="#293d40" stroke-width="3"/><rect x="-15" y="16" width="30" height="22" rx="5" fill="#c95a3d" stroke="#643d32" stroke-width="2"/><path d="M-11 19h9v8h-9zm13 0h9v8H2z" fill="#c6e5df"/><path d="M-13 32h26" stroke="#efd6a4" stroke-width="2"/>';
  }
  g.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
  current = x;
  $("measure").value =
    "Cabin at " +
    Math.round(x - Model.west) +
    " m · clearance " +
    Math.max(0, p.clearance).toFixed(1) +
    " m · route minimum " +
    Math.min(...profile.map((p) => p.clearance)).toFixed(1) +
    " m";
}
function rebuild() {
  ride.stop();
  riding = false;
  direction = 1;
  anchors = Model.supports(pylons);
  profile = Model.survey(pylons, slack);
  landscape();
  cabin(Model.west);
  $("dispatch").textContent = "Dispatch cabin";
}
function inputs() {
  const p = pylons[selected],
    bounds = ranges[selected];
  $("station").min = bounds[0];
  $("station").max = bounds[1];
  $("station").value = p.x;
  $("height").value = p.height;
  $("slack").value = slack;
  $("stationOut").value = p.x - Model.west + " m east";
  $("heightOut").value = p.height + " m";
  $("slackOut").value = slack + " m per reference span";
  $("pylon").value = selected;
}
function dispatch() {
  if (riding) {
    ride.stop();
    riding = false;
    $("dispatch").textContent = "Resume cabin";
    Studio.status("Cabin held on the cable.");
    return;
  }
  const from = current,
    goal = direction > 0 ? Model.east : Model.west;
  const obstruction =
    profile.find((p) => p.x > from && direction > 0 && p.clearance <= 0) ||
    [...profile]
      .reverse()
      .find((p) => p.x < from && direction < 0 && p.clearance <= 0);
  const to = obstruction ? obstruction.x : goal;
  riding = true;
  $("dispatch").textContent = "Hold cabin";
  Studio.status("Cabin travelling " + (direction > 0 ? "east." : "west."));
  ride.start(
    Math.max(0.4, Math.abs(to - from) / 153),
    (t) => cabin(from + (to - from) * t),
    () => {
      riding = false;
      if (obstruction) {
        direction *= -1;
        $("dispatch").textContent = "Reverse cabin";
        Studio.status(
          "Cabin touched the hillside. Move a pylon or reverse the cabin.",
        );
      } else {
        direction *= -1;
        $("dispatch").textContent = "Dispatch return";
        Studio.status(
          "Cabin arrived at the " +
            (to === Model.east ? "east" : "west") +
            " platform.",
        );
      }
    },
  );
}
$("pylon").replaceChildren(
  ...["West meadow", "High ridge", "East meadow"].map(
    (n, i) => new Option(n, i),
  ),
);
$("pylon").onchange = () => {
  selected = +$("pylon").value;
  inputs();
  landscape();
  cabin(current);
};
for (const id of ["height", "station", "slack"])
  $(id).oninput = () => {
    const p = pylons[selected];
    p.x = +$("station").value;
    p.height = +$("height").value;
    slack = +$("slack").value;
    inputs();
    rebuild();
  };
stage.onpointerdown = (e) => {
  const p = World.point(stage, e);
  const i = pylons.findIndex(
    (v) => Math.hypot(v.x - p.x, Model.ground(v.x) - v.height - p.y) < 22,
  );
  if (i < 0) return;
  selected = i;
  drag = e.pointerId;
  stage.setPointerCapture(drag);
  inputs();
};
stage.onpointermove = (e) => {
  if (drag !== e.pointerId) return;
  const p = World.point(stage, e),
    b = ranges[selected],
    x = Math.max(b[0], Math.min(b[1], Math.round(p.x)));
  pylons[selected] = {
    x,
    height: Math.round(Math.max(14, Math.min(120, Model.ground(x) - p.y))),
  };
  inputs();
  rebuild();
};
stage.onpointerup = stage.onpointercancel = () => {
  drag = null;
};
$("dispatch").onclick = dispatch;
$("restart").onclick = () => {
  rebuild();
  Studio.status("Cabin returned west.");
};
$("reset").onclick = () => {
  pylons = Model.defaults();
  selected = 1;
  slack = 16;
  inputs();
  rebuild();
  Studio.status("Valley crossing restored.");
};
$("export").onclick = () =>
  Studio.download(
    "cable-car-clearance.csv",
    [
      "station_m,cable_elevation,ground_elevation,cabin_clearance_m",
      ...profile.map((p) =>
        [
          p.x - Model.west,
          (420 - p.y).toFixed(2),
          (420 - Model.ground(p.x)).toFixed(2),
          p.clearance.toFixed(2),
        ].join(","),
      ),
    ].join("\n"),
    "text/csv",
  );
$("reset").click();
