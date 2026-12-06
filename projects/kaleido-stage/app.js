const $ = World.get,
  stage = $("exhibit"),
  a = World.add,
  turn = World.animator(),
  cx = 292,
  cy = 210;
let pieces,
  selected,
  pairs,
  rotation,
  drag = null;
const shapes = {
  Leaf: "M-19 0Q-5-13 18 0Q-1 13-19 0Z",
  Lozenge: "M-11 0L0-10 12 0 0 10Z",
  Bead: "M-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0",
  Sliver: "M-17 1L11-5 17 2 0 5Z",
};
function crystal(parent, p, x, y, angle) {
  const g = a(parent, "g", {
    transform: `translate(${x} ${y}) rotate(${angle})`,
  });
  a(g, "path", {
    d: shapes[p.shape],
    fill: p.color,
    stroke: "#f5dfdb",
    "stroke-width": 0.8,
  });
  a(g, "path", {
    d: p.shape === "Bead" ? "M-4 -1q1 -4 5 -3" : "M-8 0L0 -3 7 0",
    fill: "none",
    stroke: "#fff3d4",
    "stroke-width": 1.5,
    opacity: 0.75,
  });
}
function lens() {
  stage.innerHTML =
    '<defs><radialGradient id="velvet"><stop stop-color="#553850"/><stop offset="1" stop-color="#271f37"/></radialGradient><radialGradient id="optic"><stop stop-color="#604259"/><stop offset=".58" stop-color="#383046"/><stop offset="1" stop-color="#171928"/></radialGradient><linearGradient id="brass" x2="1" y2="1"><stop stop-color="#845b48"/><stop offset=".4" stop-color="#edcc98"/><stop offset=".62" stop-color="#b58a62"/><stop offset="1" stop-color="#705348"/></linearGradient></defs>';
  a(stage, "rect", { width: 760, height: 420, fill: "url(#velvet)" });
  for (let i = 0; i < 32; i++)
    a(stage, "path", {
      d: `M${i * 28 - 160} 420l180 -420`,
      stroke: "#8e6380",
      opacity: 0.08,
    });
  a(stage, "circle", {
    cx,
    cy,
    r: 192,
    fill: "url(#brass)",
    stroke: "#1c1724",
    "stroke-width": 5,
  });
  a(stage, "circle", {
    cx,
    cy,
    r: 171,
    fill: "url(#optic)",
    stroke: "#4d3d42",
    "stroke-width": 4,
  });
  const rim = a(stage, "g", {
    id: "rim",
    transform: `translate(${cx} ${cy}) rotate(${rotation})`,
  });
  for (let i = 0; i < 72; i++)
    a(rim, "path", {
      d: `M177 0h${i % 6 === 0 ? 10 : 4}`,
      transform: `rotate(${i * 5})`,
      stroke: "#7f5a46",
      "stroke-width": i % 6 === 0 ? 2 : 1,
    });
  const angle = Math.PI / pairs,
    dx = 166 * Math.cos(angle),
    dy = 166 * Math.sin(angle);
  const defs = stage.querySelector("defs"),
    clip = a(defs, "clipPath", { id: "sectorClip" });
  a(clip, "path", { d: `M0 0L166 0A166 166 0 0 1 ${dx} ${dy}Z` });
  const source = a(defs, "g", {
    id: "glassSector",
    "clip-path": "url(#sectorClip)",
  });
  a(source, "path", {
    d: `M0 0H166A166 166 0 0 1 ${dx} ${dy}Z`,
    fill: "#6c526a",
    opacity: 0.24,
  });
  for (const p of pieces) {
    const q = Model.point(p, pairs);
    crystal(source, p, q.x, q.y, (p.u * 180) / pairs + 14);
  }
  const optics = a(rim, "g", { id: "mirrors" });
  for (let i = 0; i < pairs * 2; i++)
    a(optics, "use", {
      href: "#glassSector",
      transform: Model.sector(i, pairs),
    });
  a(rim, "circle", { r: 4, fill: "#f1cd99" });
  a(stage, "path", { d: "M533 75v270", stroke: "#886a80" });
  a(
    stage,
    "text",
    {
      x: 558,
      y: 98,
      fill: "#edd7bd",
      "font-family": "Georgia",
      "font-size": 19,
    },
    "Loose glass",
  );
  a(
    stage,
    "text",
    {
      x: 558,
      y: 122,
      fill: "#bfa6b6",
      "font-family": "monospace",
      "font-size": 12,
    },
    "ONE MIRROR WEDGE",
  );
  const tray = a(stage, "g", { transform: "translate(555 237) scale(1.02)" });
  a(tray, "path", {
    d: `M0 0L166 0A166 166 0 0 1 ${dx} ${dy}Z`,
    fill: "#252236",
    stroke: "#d2af92",
    "stroke-width": 2,
  });
  for (const [i, p] of pieces.entries()) {
    const q = Model.point(p, pairs);
    crystal(tray, p, q.x, q.y, (p.u * 180) / pairs + 14);
    if (i === selected)
      a(tray, "circle", {
        cx: q.x,
        cy: q.y,
        r: 16,
        fill: "none",
        stroke: "#fff1d2",
        "stroke-dasharray": "3 3",
      });
  }
  a(
    stage,
    "text",
    {
      x: 556,
      y: 335,
      fill: "#d5bfa7",
      "font-size": 13,
      "font-family": "monospace",
    },
    pairs * 2 + " REFLECTIONS",
  );
  $("measure").value =
    pieces.length +
    " glass pieces · " +
    pairs * 2 +
    " sectors · rim " +
    Math.round(rotation) +
    "°";
}
function inputs() {
  const p = pieces[selected];
  $("sectors").value = pairs;
  $("sectorsOut").value = pairs + " pairs";
  $("rotation").value = Math.round(rotation) % 360;
  $("piece").replaceChildren(
    ...pieces.map((p, i) => new Option(i + 1 + " · " + p.shape, i)),
  );
  $("piece").value = selected;
  $("shape").value = p.shape;
  $("colour").value = p.color;
  $("radius").value = Math.round(p.r);
  $("angle").value = Math.round(p.u * 100);
  $("remove").disabled = pieces.length === 1;
  $("add").disabled = pieces.length === 12;
}
function refresh() {
  turn.stop();
  inputs();
  lens();
}
$("spin").onclick = () => {
  const from = rotation;
  turn.start(
    3.2,
    (t) => {
      rotation = (from + 360 * t) % 360;
      $("rotation").value = Math.round(rotation) % 360;
      lens();
    },
    () => Studio.status("The drum completed one turn."),
  );
  Studio.status("Turning the mirror chamber.");
};
$("piece").onchange = () => {
  selected = +$("piece").value;
  refresh();
};
for (const id of ["shape", "colour", "angle", "radius", "sectors", "rotation"])
  $(id).oninput = () => {
    const p = pieces[selected];
    p.shape = $("shape").value;
    p.color = $("colour").value;
    p.u = +$("angle").value / 100;
    p.r = +$("radius").value;
    pairs = +$("sectors").value;
    rotation = +$("rotation").value;
    refresh();
  };
$("add").onclick = () => {
  const n = pieces.length;
  pieces.push({
    shape: Object.keys(shapes)[n % 4],
    color: ["#aecac2", "#e48aa0", "#e8bb73"][n % 3],
    r: 32 + ((n * 21) % 125),
    u: 0.3 + (n % 4) * 0.1,
  });
  selected = n;
  refresh();
};
$("remove").onclick = () => {
  if (pieces.length < 2) return;
  pieces.splice(selected, 1);
  selected = Math.min(selected, pieces.length - 1);
  refresh();
};
stage.onpointerdown = (e) => {
  const p = World.point(stage, e),
    x = p.x - cx,
    y = p.y - cy,
    r = Math.hypot(x, y);
  if (r > 195) return;
  turn.stop();
  stage.setPointerCapture(e.pointerId);
  if (r > 165) {
    drag = { type: "turn", base: rotation, angle: Math.atan2(y, x) };
    return;
  }
  const folded = Model.fold(x, y, pairs, rotation),
    q = Model.point(folded, pairs);
  selected = pieces
    .map((v) => {
      const t = Model.point(v, pairs);
      return Math.hypot(q.x - t.x, q.y - t.y);
    })
    .reduce((best, v, i, arr) => (v < arr[best] ? i : best), 0);
  drag = { type: "piece" };
  inputs();
  lens();
};
stage.onpointermove = (e) => {
  if (!drag) return;
  const p = World.point(stage, e),
    x = p.x - cx,
    y = p.y - cy;
  if (drag.type === "turn")
    rotation =
      (((drag.base + ((Math.atan2(y, x) - drag.angle) * 180) / Math.PI) % 360) +
        360) %
      360;
  else Object.assign(pieces[selected], Model.fold(x, y, pairs, rotation));
  inputs();
  lens();
};
stage.onpointerup = stage.onpointercancel = () => {
  drag = null;
};
$("reset").onclick = () => {
  pieces = Model.defaults();
  pairs = 6;
  rotation = 0;
  selected = 0;
  refresh();
  Studio.status("Glass chamber restored.");
};
$("export").onclick = () => World.save(stage, "kaleido-optical-plate.svg");
$("reset").click();
