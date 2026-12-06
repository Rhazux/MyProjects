const { $, box } = Field,
  colors = ["#ff826e", "#b1eea9", "#83abff"];
let prisms,
  rays,
  running = false,
  drag = false,
  pos = 1;
function render() {
  const ids =
    $("glass").value === "crown" ? [1.5, 1.52, 1.55] : [1.58, 1.63, 1.7];
  rays = ids.map((n) => Model.trace(prisms, +$("tilt").value, n));
  const grid = Array.from(
    { length: 36 },
    (_, i) => '<path d="M' + i * 20 + ' 18v375" stroke="#363444"/>',
  ).join("");
  box.innerHTML = `<defs><linearGradient id="glassPaint" x2="1" y2="1"><stop stop-color="#abf7e8" stop-opacity=".43"/><stop offset=".55" stop-color="#8493dd" stop-opacity=".2"/><stop offset="1" stop-color="#b0c2ef" stop-opacity=".4"/></linearGradient></defs><rect width="720" height="420" fill="#222331"/>${grid}<rect x="7" y="18" width="699" height="374" rx="4" fill="none" stroke="#5b5365"/><path d="M0 217h24" stroke="#faeac8" stroke-width="9"/><g id="crystals">${prisms.map((p, i) => `<polygon points="${Field.line(Model.triangle(p))}" stroke="${i === +$("crystal").value ? "#f3d9a1" : "#9eb1c5"}" stroke-width="2.5" fill="url(#glassPaint)"/><text x="${p.x}" y="${p.y + 10}" fill="#f3efda" text-anchor="middle" font-family="Georgia" font-size="16">${i ? "II" : "I"}</text>`).join("")}</g>${rays.map((r, i) => `<polyline points="${Field.line(r.path)}" stroke="${colors[i]}" stroke-width="2" opacity=".8" fill="none"/><circle id="pulse${i}" r="6" fill="${colors[i]}" stroke="#fffae9" stroke-width="1"/>`).join("")}<g stroke="#cab9a2">${Array.from({ length: 32 }, (_, i) => '<path d="M' + (16 + i * 22) + " 403v" + (i % 5 === 0 ? 9 : 4) + '"/>').join("")}</g>`;
  updatePulse(pos);
  sync();
}
function updatePulse(t) {
  pos = t;
  rays.forEach((r, i) => {
    const [cx, cy] = Model.sample(r.path, t);
    Field.set("pulse" + i, { cx, cy });
  });
}
function sync() {
  const p = prisms[+$("crystal").value];
  for (const k of ["x", "y", "rot"]) {
    $(k).value = p[k];
    $(k + "Out").value = p[k] + (k === "rot" ? "°" : " px");
  }
  $("tiltOut").value = $("tilt").value + "°";
  $("measure").textContent =
    "Green ray · " +
    rays[1].events.length +
    " glass encounters · " +
    rays[1].events.filter((e) => e === "reflection").length +
    " internal reflections";
}
function edit(x, y, rot) {
  const n = +$("crystal").value,
    other = prisms[1 - n];
  if (Math.hypot(x - other.x, y - other.y) < 123) {
    Field.status("Leave a clear space between the two prisms.");
    sync();
    return;
  }
  Field.stop();
  running = false;
  pos = 1;
  prisms[n] = { x, y, rot };
  render();
}
for (const k of ["x", "y", "rot"])
  $(k).oninput = () => edit(+$("x").value, +$("y").value, +$("rot").value);
$("crystal").onchange = render;
$("tilt").oninput = $("glass").onchange = () => {
  Field.stop();
  pos = 1;
  render();
};
box.onpointerdown = (e) => {
  const p = Field.at(e);
  const near = prisms.findIndex((v) => Math.hypot(v.x - p.x, v.y - p.y) < 62);
  if (near >= 0) $("crystal").value = near;
  drag = true;
  box.setPointerCapture(e.pointerId);
  place(p);
};
function place(p) {
  edit(
    Math.round(Field.clamp(p.x, 95, 625)),
    Math.round(Field.clamp(p.y, 85, 335)),
    prisms[+$("crystal").value].rot,
  );
}
box.onpointermove = (e) => {
  if (drag) place(Field.at(e));
};
box.onpointerup = box.onpointercancel = () => {
  drag = false;
};
$("fire").onclick = () => {
  running = true;
  Field.status("Pulse crossing the bench.");
  Field.play(3000, updatePulse, () => {
    running = false;
    Field.status("The three arrival spots are held on the bench.");
  });
};
$("save").onclick = () => Field.xml("prism-rail-ray-diagram.svg");
function reset() {
  Field.stop();
  pos = 1;
  prisms = [
    { x: 243, y: 220, rot: 8 },
    { x: 462, y: 285, rot: -43 },
  ];
  $("crystal").value = 0;
  $("tilt").value = 0;
  $("glass").value = "crown";
  render();
  Field.status("Drag a prism or adjust its rail position and rotation.");
}
$("reset").onclick = reset;
reset();
